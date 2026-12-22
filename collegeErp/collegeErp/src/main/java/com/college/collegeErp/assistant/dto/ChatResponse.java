package com.college.collegeErp.assistant.dto;

import java.time.Instant;
import java.util.List;

public record ChatResponse(
        String answer,
        String intent,
        List<String> sources,
        Instant generatedAt
) {}
