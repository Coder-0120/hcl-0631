package com.college.collegeErp.examination.service;

import com.college.collegeErp.enrollment.entity.Enrollment;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;
import com.college.collegeErp.enrollment.repository.EnrollmentRepository;
import com.college.collegeErp.examination.dto.*;
import com.college.collegeErp.examination.entity.Exam;
import com.college.collegeErp.examination.entity.ExamSession;
import com.college.collegeErp.examination.enums.ExamStatus;
import com.college.collegeErp.examination.repository.ExamRepository;
import com.college.collegeErp.examination.repository.ExamSessionRepository;
import com.college.collegeErp.faculty.repository.FacultyRepository;
import com.college.collegeErp.facultySubject.entity.FacultySubjectAssignment;
import com.college.collegeErp.facultySubject.repository.FacultySubjectAssignmentRepository;
import com.college.collegeErp.result.dto.*;
import com.college.collegeErp.result.entity.ExamResult;
import com.college.collegeErp.result.repository.ExamResultRepository;
import com.college.collegeErp.student.entity.Student;
import com.college.collegeErp.student.repository.StudentRepository;
import com.college.collegeErp.user.enums.Role;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Locale;

@Service @RequiredArgsConstructor @Transactional
public class ExaminationService {
    private final ExamRepository examRepository;
    private final ExamResultRepository resultRepository;
    private final FacultySubjectAssignmentRepository assignmentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final FacultyRepository facultyRepository;
    private final ExamSessionRepository sessionRepository;
    private final com.college.collegeErp.semester.repository.SemesterRepository semesterRepository;
    private final com.college.collegeErp.subject.repository.SubjectRepository subjectRepository;

    private String email() {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        if (a == null || !a.isAuthenticated()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required");
        return a.getName();
    }
    private boolean admin() { return hasRole("ROLE_ADMIN"); }
    private boolean hasRole(String role) {
        Authentication a = SecurityContextHolder.getContext().getAuthentication();
        return a != null && a.getAuthorities().stream().anyMatch(x -> x.getAuthority().equals(role));
    }
    private void requireAdmin() { if (!admin()) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required"); }
    private Exam getExam(Long id) { return examRepository.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Exam not found")); }
    private FacultySubjectAssignment getAssignment(Long id) {
        return assignmentRepository.findByAssignmentIdAndIsDeletedFalseAndIsActiveTrue(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Active faculty-subject assignment not found"));
    }
    private void checkFaculty(FacultySubjectAssignment assignment) {
        if (admin()) return;
        if (!hasRole("ROLE_FACULTY")) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Faculty access required");
        var faculty = facultyRepository.findByUserEmail(email()).orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Faculty profile not found"));
        if (!faculty.getFacultyId().equals(assignment.getFaculty().getFacultyId())) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not assigned to this subject");
    }
    private ExamResponse examDto(Exam e) {
        var a=e.getAssignment(); var s=a.getSubject(); var f=a.getFaculty();
        return new ExamResponse(e.getExamId(),e.getExamName(),e.getExamType(),a.getAssignmentId(),s.getSubjectId(),s.getSubjectName(),s.getSubjectCode(),f.getUser().getFirstName()+" "+f.getUser().getLastName(),a.getAcademicYear(),a.getSection(),e.getExamDate(),e.getMaxMarks(),e.getPassMarks(),e.getStatus(),e.getSession()==null?null:e.getSession().getSessionId(),e.getSubmissionStatus(),a.getFaculty().getDepartment().getDepartmentName(),s.getCourse().getCourseName(),s.getSemester().getSemesterName());
    }
    public ExamResponse createExam(ExamRequest r) {
        requireAdmin();
        if (r.passMarks() > r.maxMarks()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Pass marks cannot exceed maximum marks");
        var a=getAssignment(r.assignmentId());
        Exam e=Exam.builder().examName(r.examName()).examType(r.examType()).assignment(a).examDate(r.examDate()).maxMarks(r.maxMarks()).passMarks(r.passMarks()).status(ExamStatus.SCHEDULED).build();
        return examDto(examRepository.save(e));
    }
    public List<ExamResponse> getExams() {
        var all=examRepository.findAllByOrderByExamDateDesc();
        if (hasRole("ROLE_FACULTY")) {
            var faculty=facultyRepository.findByUserEmail(email()).orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN,"Faculty profile not found"));
            all=all.stream().filter(e -> e.getAssignment().getFaculty().getFacultyId().equals(faculty.getFacultyId())).toList();
        }
        if (hasRole("ROLE_STUDENT")) {
            Student student = studentRepository.findByUserEmail(email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student profile not found"));
            all = all.stream()
                .filter(e -> isStudentEnrolled(student, e))
                .toList();
        }
        return all.stream().map(this::examDto).toList();
    }

    public java.util.Map<String,Object> createSession(ExamSessionRequest request) {
        requireAdmin();
        var semester = semesterRepository.findById(request.semesterId()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Semester not found"));
        var requiredSubjects = subjectRepository.findAllBySemesterSemesterIdAndIsDeletedFalseAndIsActiveTrue(semester.getSemesterId());
        if (requiredSubjects.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"No active subjects are configured for this semester");
        var requestedAssignments = request.exams().stream().map(x -> getAssignment(x.assignmentId())).toList();
        var submittedSubjectIds = requestedAssignments.stream().map(x -> x.getSubject().getSubjectId()).toList();
        if (submittedSubjectIds.size() != new java.util.HashSet<>(submittedSubjectIds).size()
                || requestedAssignments.size() != requiredSubjects.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide exactly one examination schedule for every active semester subject");
        }
        var missingSubjects = requiredSubjects.stream().filter(x -> !submittedSubjectIds.contains(x.getSubjectId())).map(x -> x.getSubjectName()).toList();
        if (!missingSubjects.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Assign faculty to every semester subject before creating the session. Missing: " + String.join(", ",missingSubjects));
        var session = sessionRepository.save(ExamSession.builder().sessionName(request.sessionName()).academicYear(request.academicYear()).semester(semester).status("DRAFT").build());
        var created = new java.util.ArrayList<ExamResponse>();
        for (var item : request.exams()) {
            if (item.passMarks() > item.maxMarks()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Pass marks cannot exceed maximum marks");
            var assignment = getAssignment(item.assignmentId());
            if (!assignment.getSubject().getSemester().getSemesterId().equals(semester.getSemesterId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Every subject assignment must belong to the selected semester");
            if (!assignment.getAcademicYear().equals(request.academicYear())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Every assignment must match the session academic year");
            Exam exam = Exam.builder().examName(item.examName()).examType(com.college.collegeErp.examination.enums.ExamType.MIDTERM).assignment(assignment).examDate(item.examDate()).maxMarks(item.maxMarks()).passMarks(item.passMarks()).session(session).status(ExamStatus.SCHEDULED).submissionStatus("NOT_SUBMITTED").build();
            created.add(examDto(examRepository.save(exam)));
        }
        return java.util.Map.of("sessionId",session.getSessionId(),"sessionName",session.getSessionName(),"academicYear",session.getAcademicYear(),"status",session.getStatus(),"exams",created);
    }
    private java.util.Map<String,Object> row(Object... values) {
        if (values.length % 2 != 0) throw new IllegalArgumentException("Map values must be key/value pairs");
        java.util.Map<String,Object> result = new java.util.LinkedHashMap<>();
        for (int i = 0; i < values.length; i += 2) {
            result.put(String.valueOf(values[i]), values[i + 1]);
        }
        return result;
    }

    public List<java.util.Map<String,Object>> sessions() {
        Long facultyId = null;
        if (hasRole("ROLE_FACULTY")) facultyId = facultyRepository.findByUserEmail(email()).orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN,"Faculty profile not found")).getFacultyId();
        final Long visibleFacultyId = facultyId;
        final boolean studentView = hasRole("ROLE_STUDENT");
        return sessionRepository.findAllByOrderByCreatedAtDesc().stream().map(s -> {
            Student loggedInStudent = studentView ? studentRepository.findByUserEmail(email())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student profile not found")) : null;
            List<java.util.Map<String,Object>> rows = examRepository.findAllBySessionSessionIdOrderByExamDateAsc(s.getSessionId()).stream()
                .filter(e -> visibleFacultyId == null || e.getAssignment().getFaculty().getFacultyId().equals(visibleFacultyId))
                .filter(e -> !studentView || isStudentEnrolled(loggedInStudent, e))
                .map(e -> {
                    int eligible = studentView ? 1 : eligibleRoster(e.getExamId()).size();
                    int entered = studentView ? 0 : resultRepository.findAllByExamExamIdOrderByStudentEnrollmentNumberAsc(e.getExamId()).size();
                    var examRow = row("examId",e.getExamId(),"examName",e.getExamName(),"subjectName",e.getAssignment().getSubject().getSubjectName(),"facultyName",studentView ? null : e.getAssignment().getFaculty().getUser().getFirstName()+" "+e.getAssignment().getFaculty().getUser().getLastName(),"submissionStatus",studentView ? e.getStatus().name() : e.getSubmissionStatus(),"status",e.getStatus().name(),"examDate",e.getExamDate(),"maxMarks",e.getMaxMarks(),"passMarks",e.getPassMarks(),"studentCount",eligible,"submittedCount",entered);
                    if (studentView) {
                        examRow.remove("submissionStatus");
                        if (!"PUBLISHED".equals(s.getStatus())) examRow.remove("status");
                    }
                    return examRow;
                }).toList();
            return row("sessionId",s.getSessionId(),"sessionName",s.getSessionName(),"academicYear",s.getAcademicYear(),"semesterId",s.getSemester().getSemesterId(),"semesterName",s.getSemester().getSemesterName(),"courseId",s.getSemester().getCourse().getCourseId(),"courseName",s.getSemester().getCourse().getCourseName(),"departmentId",s.getSemester().getCourse().getDepartment().getDepartmentId(),"departmentName",s.getSemester().getCourse().getDepartment().getDepartmentName(),"status",s.getStatus(),"examDate",rows.stream().map(x -> x.get("examDate")).filter(java.util.Objects::nonNull).min(java.util.Comparator.comparing(Object::toString)).orElse("—"),"exams",rows);
        }).filter(s -> admin() || !((List<?>)s.get("exams")).isEmpty()).toList();
    }
    private boolean isStudentEnrolled(Student student, Exam exam) {
        Long semesterId = exam.getAssignment().getSubject().getSemester().getSemesterId();
        String academicYear = exam.getAssignment().getAcademicYear();
        return enrollmentRepository.findAllByStudentStudentIdAndIsDeletedFalseOrderByEnrollmentDateDesc(student.getStudentId())
            .stream().anyMatch(en -> en.getStatus() == EnrollmentStatus.ACTIVE
                && en.getSemester().getSemesterId().equals(semesterId)
                && en.getAcademicYear().equals(academicYear));
    }

    public java.util.Map<String,Object> reviewSubmission(Long examId,String decision) {
        requireAdmin(); Exam e=getExam(examId);
        if (!java.util.Set.of("APPROVED","RETURNED").contains(decision)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Decision must be APPROVED or RETURNED");
        if (!"SUBMITTED".equals(e.getSubmissionStatus())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Only submitted marks can be reviewed");
        e.setSubmissionStatus(decision); examRepository.save(e); return java.util.Map.of("examId",examId,"submissionStatus",decision);
    }
    public java.util.Map<String,Object> publishSession(Long sessionId) {
        requireAdmin(); var session=sessionRepository.findById(sessionId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Session not found"));
        var exams=examRepository.findAllBySessionSessionIdOrderByExamDateAsc(sessionId);
        if (exams.isEmpty() || exams.stream().anyMatch(e -> !"APPROVED".equals(e.getSubmissionStatus()))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"All subject marks must be submitted and approved before publishing");
        exams.forEach(e -> { e.setStatus(ExamStatus.PUBLISHED); examRepository.save(e); }); session.setStatus("PUBLISHED"); sessionRepository.save(session);
        return java.util.Map.of("sessionId",sessionId,"status","PUBLISHED","publishedExams",exams.size());
    }
    public java.util.Map<String,Object> submitMarks(Long examId) {
        Exam e=getExam(examId); checkFaculty(e.getAssignment());
        if (e.getStatus()==ExamStatus.PUBLISHED) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Published marks cannot be changed");
        var eligible=eligibleRoster(examId);
        var entered=resultRepository.findAllByExamExamIdOrderByStudentEnrollmentNumberAsc(examId);
        if (eligible.isEmpty() || entered.size()!=eligible.size()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Enter marks for every eligible student before submitting");
        e.setSubmissionStatus("SUBMITTED"); examRepository.save(e); return java.util.Map.of("examId",examId,"submissionStatus","SUBMITTED");
    }

    public ExamResponse getExamById(Long id) { return examDto(getExam(id)); }
    public ExamResponse updateStatus(Long id, ExamStatus status) {
        requireAdmin(); Exam e=getExam(id); if (e.getSession()!=null && status==ExamStatus.PUBLISHED) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Publish the complete examination session instead of an individual subject exam"); e.setStatus(status); return examDto(examRepository.save(e));
    }
    public ExamResultResponse saveResult(Long examId, ExamResultRequest r) {
        Exam exam=getExam(examId); checkFaculty(exam.getAssignment());
        if (exam.getStatus()==ExamStatus.PUBLISHED) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Published results cannot be modified");
        if (!admin() && "SUBMITTED".equals(exam.getSubmissionStatus())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Submitted marks are locked until Admin returns them");
        if (r.obtainedMarks()>exam.getMaxMarks()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Obtained marks cannot exceed maximum marks");
        Student student=studentRepository.findByStudentIdAndIsDeletedFalse(r.studentId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Student not found"));
        Enrollment enrollment=enrollmentRepository.findAllByStudentStudentIdAndIsDeletedFalseOrderByEnrollmentDateDesc(student.getStudentId()).stream().filter(x -> x.getSemester().getSemesterId().equals(exam.getAssignment().getSubject().getSemester().getSemesterId()) && x.getAcademicYear().equals(exam.getAssignment().getAcademicYear())).findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Student is not enrolled in this exam semester and academic year"));
        ExamResult result=resultRepository.findByExamExamIdAndStudentStudentId(examId,student.getStudentId()).orElseGet(ExamResult::new);
        result.setExam(exam); result.setStudent(student); result.setEnrollment(enrollment); result.setObtainedMarks(r.obtainedMarks()); result.setGrade(grade(r.obtainedMarks(),exam.getMaxMarks())); result.setPassed(r.obtainedMarks()>=exam.getPassMarks()); result.setRemarks((r.remarks()==null || r.remarks().isBlank()) ? (r.obtainedMarks()>=exam.getPassMarks() ? "Passed the examination." : "Below the required passing marks.") : r.remarks().trim());
        return resultDto(resultRepository.save(result));
    }
    private String grade(double marks,double max) {
        double p=marks*100.0/max;
        if(p>=90)return "A+"; if(p>=80)return "A"; if(p>=70)return "B+"; if(p>=60)return "B"; if(p>=50)return "C"; if(p>=40)return "D"; return "F";
    }
    private ExamResultResponse resultDto(ExamResult r) {
        double p=r.getObtainedMarks()*100.0/r.getExam().getMaxMarks(); Student s=r.getStudent();
        return new ExamResultResponse(r.getResultId(),r.getExam().getExamId(),r.getExam().getExamName(),s.getStudentId(),s.getUser().getFirstName()+" "+s.getUser().getLastName(),s.getEnrollmentNumber(),r.getEnrollment().getEnrollmentId(),r.getExam().getMaxMarks(),r.getObtainedMarks(),Math.round(p*100.0)/100.0,r.getGrade(),r.getPassed(),r.getRemarks(),r.getExam().getSession()==null?null:r.getExam().getSession().getSessionId(),r.getExam().getSession()==null?null:r.getExam().getSession().getSessionName(),r.getExam().getAssignment().getSubject().getSubjectName(),r.getExam().getAssignment().getFaculty().getDepartment().getDepartmentName(),r.getExam().getAssignment().getSubject().getCourse().getCourseName());
    }
    public List<java.util.Map<String,Object>> eligibleRoster(Long examId) {
        Exam exam=getExam(examId); checkFaculty(exam.getAssignment());
        Long semesterId=exam.getAssignment().getSubject().getSemester().getSemesterId(); String year=exam.getAssignment().getAcademicYear();
        return enrollmentRepository.findAllByStatusAndIsDeletedFalse(EnrollmentStatus.ACTIVE).stream()
            .filter(en -> en.getSemester().getSemesterId().equals(semesterId) && en.getAcademicYear().equals(year))
            .map(en -> en.getStudent()).filter(st -> Boolean.FALSE.equals(st.getIsDeleted()))
            .distinct().map(st -> java.util.Map.<String,Object>of("studentId",st.getStudentId(),"studentName",st.getUser().getFirstName()+" "+st.getUser().getLastName(),"enrollmentNumber",st.getEnrollmentNumber()))
            .toList();
    }
    public List<ExamResultResponse> getExamResults(Long examId) {
        Exam exam=getExam(examId); checkFaculty(exam.getAssignment());
        return resultRepository.findAllByExamExamIdOrderByStudentEnrollmentNumberAsc(examId).stream().map(this::resultDto).toList();
    }
    public List<ExamResultResponse> myResults() {
        if (!hasRole("ROLE_STUDENT")) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Student access required");
        Student student=studentRepository.findByUserEmail(email()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Student profile not found"));
        return resultRepository.findAllByStudentStudentIdOrderByCreatedAtDesc(student.getStudentId()).stream().filter(r->r.getExam().getStatus()==ExamStatus.PUBLISHED).map(this::resultDto).toList();
    }
}
