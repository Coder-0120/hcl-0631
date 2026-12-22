package com.college.collegeErp.assistant.service;

import com.college.collegeErp.assistant.dto.ChatResponse;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.regex.Pattern;

/**
 * Hybrid RAG + Text-to-SQL assistant. It retrieves relevant live schema/business
 * context, asks Gemini for a read-only query, validates it, executes it, and
 * asks Gemini to explain only the returned database rows.
 */
@Service
@RequiredArgsConstructor
public class CollegeAssistantService {
    private final GeminiClient geminiClient;
    private final EntityManager entityManager;
    private final ObjectMapper objectMapper;

    private static final int MAX_ROWS = 100;
    private static final Pattern SAFE_IDENTIFIER = Pattern.compile("[a-zA-Z0-9_]+");
    private static final Set<String> BLOCKED_WORDS = Set.of(
            "insert", "update", "delete", "drop", "alter", "truncate", "create",
            "replace", "grant", "revoke", "call", "outfile", "dumpfile", "load_file",
            "sleep", "benchmark", "get_lock", "release_lock"
    );
    private static final Set<String> SENSITIVE_TABLES = Set.of(
            "users", "refresh_tokens", "password_reset_tokens", "audit_logs"
    );
    private static final Set<String> SENSITIVE_COLUMN_PARTS = Set.of(
            "password", "password_hash", "token", "secret", "salt", "otp"
    );

    @Transactional(readOnly = true)
    public ChatResponse ask(String question) {
        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException("Please enter a question.");
        }

        SchemaContext schema = retrieveSchemaContext(question);
        String planningPrompt = """
                You are the database analyst for a College ERP. Answer the admin's question using the
                supplied MySQL schema context. Produce ONLY valid JSON:
                {"type":"DATABASE"|"GENERAL","sql":null,"reason":"short explanation"}

                For questions about live ERP records, choose DATABASE and generate ONE MySQL SELECT
                query. Use only tables and columns shown in the supplied schema context. Use explicit
                joins based on listed foreign keys. Respect soft deletion: add is_deleted = 0 wherever
                that column exists on a table being queried. Do not query credentials, password/token
                fields, or sensitive personal data. Never select password, token, secret, or hash columns.
                Use aggregate SQL for counts, averages, comparisons and grouped reports. If a question
                is ambiguous, choose the safest reasonable interpretation and explain assumptions in reason.
                If the requested data cannot be answered from the available schema, choose GENERAL and
                set sql to null. For general ERP/how-to questions, choose GENERAL.
                Do not invent table or column names. Do not use write operations, stored procedures,
                multiple statements, comments, or SQL variables. Do not include markdown fences.
                The application will validate your SQL and execute it with read-only restrictions.

                RETRIEVED ERP SCHEMA CONTEXT:
                %s

                ADMIN QUESTION:
                %s
                """.formatted(schema.relevantContext(), question);

        JsonNode plan = parseJson(geminiClient.generate(planningPrompt));
        String type = plan.path("type").asText("GENERAL").toUpperCase(Locale.ROOT);
        String sql = plan.path("sql").isNull() || plan.path("sql").isMissingNode()
                ? null : plan.path("sql").asText(null);
        String reason = plan.path("reason").asText("");

        if (!"DATABASE".equals(type) || sql == null || sql.isBlank()) {
            String answer = geminiClient.generate("""
                    You are the College ERP assistant for an authenticated administrator.
                    Answer helpfully and accurately. You do not have live database results for this question,
                    so do not invent student counts, marks, attendance, names or other live facts.
                    If it asks for live ERP data, explain that the required data was not available in the
                    retrieved schema. Keep the answer concise.
                    Question: %s
                    Context: %s
                    """.formatted(question, reason));
            return new ChatResponse(answer, "GENERAL", schema.tableNames(), Instant.now());
        }

        validateReadOnlySql(sql, schema.allowedTables());
        List<?> rows;
        try {
            Query query = entityManager.createNativeQuery(sql);
            query.setMaxResults(MAX_ROWS);
            query.setHint("jakarta.persistence.query.timeout", 10000);
            rows = query.getResultList();
        } catch (RuntimeException ex) {
            throw new IllegalStateException("I understood the question, but the generated database query could not be executed safely. Please rephrase the question or check the ERP schema. Details: " + safeMessage(ex), ex);
        }

        String resultData = serializeRows(rows);
        String answer = geminiClient.generate("""
                You are the College ERP reporting assistant. Answer the administrator's question using
                ONLY the database result below. Never invent values or imply data exists if the result is empty.
                Explain calculations and assumptions briefly. Format multi-row results as a readable Markdown
                table when useful. Mention that output is capped at 100 rows if there are 100 rows.
                If no records were returned, say so clearly. Do not expose internal SQL.

                ADMIN QUESTION: %s
                QUERY PLANNER NOTE: %s
                DATABASE RESULT (JSON-like rows): %s
                """.formatted(question, reason, resultData));

        List<String> sources = schema.tableNames().isEmpty() ? List.of("College ERP database") : schema.tableNames();
        return new ChatResponse(answer, "RAG_TEXT_TO_SQL", sources, Instant.now());
    }

    /** Retrieves relevant schema chunks from MySQL metadata (schema-aware RAG). */
    private SchemaContext retrieveSchemaContext(String question) {
        @SuppressWarnings("unchecked")
        List<Object[]> tableRows = entityManager.createNativeQuery("""
                SELECT TABLE_NAME, TABLE_COMMENT
                FROM information_schema.TABLES
                WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE'
                ORDER BY TABLE_NAME
                """).getResultList();

        @SuppressWarnings("unchecked")
        List<Object[]> columnRows = entityManager.createNativeQuery("""
                SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_KEY, COLUMN_COMMENT
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                ORDER BY TABLE_NAME, ORDINAL_POSITION
                """).getResultList();

        @SuppressWarnings("unchecked")
        List<Object[]> fkRows = entityManager.createNativeQuery("""
                SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
                FROM information_schema.KEY_COLUMN_USAGE
                WHERE TABLE_SCHEMA = DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL
                ORDER BY TABLE_NAME, COLUMN_NAME
                """).getResultList();

        Map<String, List<String>> columns = new LinkedHashMap<>();
        Map<String, String> descriptions = new HashMap<>();
        Set<String> allowed = new LinkedHashSet<>();
        for (Object[] row : tableRows) {
            String table = String.valueOf(row[0]);
            if (SENSITIVE_TABLES.contains(table.toLowerCase(Locale.ROOT))) continue;
            if (!SAFE_IDENTIFIER.matcher(table).matches()) continue;
            allowed.add(table);
            descriptions.put(table, row[1] == null ? "" : String.valueOf(row[1]));
            columns.put(table, new ArrayList<>());
        }
        for (Object[] row : columnRows) {
            String table = String.valueOf(row[0]);
            String column = String.valueOf(row[1]);
            if (!allowed.contains(table) || isSensitiveColumn(column)) continue;
            columns.get(table).add(column + " " + row[2] + ("NO".equals(row[3]) ? " NOT NULL" : "") + ("PRI".equals(row[4]) ? " PRIMARY KEY" : "") + (row[5] == null || String.valueOf(row[5]).isBlank() ? "" : " COMMENT '" + String.valueOf(row[5]).replace("'", "") + "'"));
        }

        List<String> relationships = new ArrayList<>();
        for (Object[] row : fkRows) {
            String from = String.valueOf(row[0]);
            String to = String.valueOf(row[2]);
            if (allowed.contains(from) && allowed.contains(to)) {
                relationships.add(from + "." + row[1] + " -> " + to + "." + row[3]);
            }
        }

        // Lightweight retrieval scoring: match question terms against table, column and comments.
        Set<String> terms = new HashSet<>(Arrays.asList(question.toLowerCase(Locale.ROOT).split("[^a-z0-9_]+")));
        List<String> ranked = new ArrayList<>(allowed);
        ranked.sort(Comparator.comparingInt((String table) -> score(table, columns.get(table), descriptions.get(table), terms)).reversed());
        // Include all schema table names for join discovery; prioritize matching tables and relevant FK links.
        StringBuilder context = new StringBuilder("TABLES AND COLUMNS (use exact identifiers):\n");
        for (String table : ranked) {
            context.append(table).append(" [").append(descriptions.getOrDefault(table, "")).append("] { ")
                    .append(String.join(", ", columns.get(table))).append(" }\n");
        }
        context.append("FOREIGN KEY RELATIONSHIPS:\n").append(String.join("\n", relationships));
        context.append("\nBUSINESS RULES: Use live records only. Soft-deleted rows must be excluded where is_deleted exists. Attendance statuses may include PRESENT, LATE, ABSENT and LEAVE; exclude LEAVE from attendance denominator. Examination result rows and exam maximum marks should be used for result percentages. Do not infer a result as published unless the database contains a publication field and the query checks it.");
        return new SchemaContext(context.toString(), List.copyOf(allowed), List.copyOf(ranked));
    }

    private int score(String table, List<String> cols, String comment, Set<String> terms) {
        int score = 0;
        String candidate = (table + " " + String.join(" ", cols) + " " + (comment == null ? "" : comment)).toLowerCase(Locale.ROOT);
        for (String term : terms) if (term.length() > 2 && candidate.contains(term)) score += 2;
        return score;
    }

    private boolean isSensitiveColumn(String column) {
        String normalized = column.toLowerCase(Locale.ROOT);
        return SENSITIVE_COLUMN_PARTS.stream().anyMatch(normalized::contains);
    }

    private void validateReadOnlySql(String sql, List<String> allowedTables) {
        String normalized = sql.trim().toLowerCase(Locale.ROOT);
        if (!normalized.startsWith("select ") && !normalized.startsWith("with ")) {
            throw new IllegalArgumentException("Only read-only SELECT queries are allowed.");
        }
        if (normalized.contains(";") || normalized.contains("--") || normalized.contains("/*") || normalized.contains("*/") || normalized.contains("@@")) {
            throw new IllegalArgumentException("The generated query contains a prohibited SQL construct.");
        }
        for (String word : BLOCKED_WORDS) {
            if (Pattern.compile("\\b" + Pattern.quote(word) + "\\b", Pattern.CASE_INSENSITIVE).matcher(sql).find()) {
                throw new IllegalArgumentException("The generated query contains a prohibited operation.");
            }
        }
        // Reject credential and token references even if a model tries to add them.
        for (String sensitive : SENSITIVE_COLUMN_PARTS) {
            if (Pattern.compile("\\b" + Pattern.quote(sensitive) + "\\w*\\b", Pattern.CASE_INSENSITIVE).matcher(sql).find()) {
                throw new IllegalArgumentException("The generated query attempted to access a protected field.");
            }
        }
        Set<String> allowed = new HashSet<>();
        for (String table : allowedTables) allowed.add(table.toLowerCase(Locale.ROOT));
        // Check identifiers following FROM/JOIN against the live schema allowlist.
        var matcher = Pattern.compile("\\b(?:from|join)\\s+([a-zA-Z0-9_]+)", Pattern.CASE_INSENSITIVE).matcher(sql);
        while (matcher.find()) {
            String table = matcher.group(1).toLowerCase(Locale.ROOT);
            if (!allowed.contains(table)) throw new IllegalArgumentException("The generated query references a table outside the ERP reporting allowlist.");
        }
        if (sql.length() > 12000) throw new IllegalArgumentException("The generated query is too large.");
    }

    private JsonNode parseJson(String raw) {
        try {
            String cleaned = raw.replaceAll("(?s)^```(?:json)?\\s*", "").replaceAll("\\s*```$", "").trim();
            return objectMapper.readTree(cleaned);
        } catch (Exception ex) {
            throw new IllegalStateException("The AI returned an invalid response. Please try again.", ex);
        }
    }

    private String serializeRows(List<?> rows) {
        if (rows == null || rows.isEmpty()) return "[] (no matching rows)";
        List<Object> normalized = new ArrayList<>();
        for (Object row : rows) normalized.add(row instanceof Object[] values ? Arrays.asList(values) : row);
        try { return objectMapper.writeValueAsString(normalized); }
        catch (Exception ex) { return normalized.toString(); }
    }

    private String safeMessage(RuntimeException ex) {
        String message = ex.getMessage();
        if (message == null) return "database validation error";
        return message.length() > 240 ? message.substring(0, 240) : message;
    }

    private record SchemaContext(String relevantContext, List<String> allowedTables, List<String> tableNames) { }
}
