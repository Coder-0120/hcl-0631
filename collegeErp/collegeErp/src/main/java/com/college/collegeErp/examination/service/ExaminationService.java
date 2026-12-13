package com.college.collegeErp.examination.service;

import com.college.collegeErp.enrollment.entity.Enrollment;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;
import com.college.collegeErp.enrollment.repository.EnrollmentRepository;
import com.college.collegeErp.examination.dto.*;
import com.college.collegeErp.examination.entity.Exam;
import com.college.collegeErp.examination.enums.ExamStatus;
import com.college.collegeErp.examination.repository.ExamRepository;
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
        return new ExamResponse(e.getExamId(),e.getExamName(),e.getExamType(),a.getAssignmentId(),s.getSubjectId(),s.getSubjectName(),s.getSubjectCode(),f.getUser().getFirstName()+" "+f.getUser().getLastName(),a.getAcademicYear(),a.getSection(),e.getExamDate(),e.getMaxMarks(),e.getPassMarks(),e.getStatus());
    }
    public ExamResponse createExam(ExamRequest r) {
        requireAdmin();
        if (r.passMarks() > r.maxMarks()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Pass marks cannot exceed maximum marks");
        var a=getAssignment(r.assignmentId());
        Exam e=Exam.builder().examName(r.examName()).examType(r.examType()).assignment(a).examDate(r.examDate()).maxMarks(r.maxMarks()).passMarks(r.passMarks()).status(ExamStatus.SCHEDULED).build();
        return examDto(examRepository.save(e));
    }
    public List<ExamResponse> getExams() { return examRepository.findAllByOrderByExamDateDesc().stream().map(this::examDto).toList(); }
    public ExamResponse getExamById(Long id) { return examDto(getExam(id)); }
    public ExamResponse updateStatus(Long id, ExamStatus status) {
        requireAdmin(); Exam e=getExam(id); e.setStatus(status); return examDto(examRepository.save(e));
    }
    public ExamResultResponse saveResult(Long examId, ExamResultRequest r) {
        Exam exam=getExam(examId); checkFaculty(exam.getAssignment());
        if (exam.getStatus()==ExamStatus.PUBLISHED) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Published results cannot be modified");
        if (r.obtainedMarks()>exam.getMaxMarks()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Obtained marks cannot exceed maximum marks");
        Student student=studentRepository.findByStudentIdAndIsDeletedFalse(r.studentId()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Student not found"));
        Enrollment enrollment=enrollmentRepository.findFirstByStudentStudentIdAndStatusAndIsDeletedFalseOrderByCreatedAtDesc(student.getStudentId(), EnrollmentStatus.ACTIVE).orElseThrow(()->new ResponseStatusException(HttpStatus.BAD_REQUEST,"Student has no active enrollment"));
        if (!enrollment.getSemester().getSemesterId().equals(exam.getAssignment().getSubject().getSemester().getSemesterId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Student is not actively enrolled in this subject semester");
        ExamResult result=resultRepository.findByExamExamIdAndStudentStudentId(examId,student.getStudentId()).orElseGet(ExamResult::new);
        result.setExam(exam); result.setStudent(student); result.setEnrollment(enrollment); result.setObtainedMarks(r.obtainedMarks()); result.setGrade(grade(r.obtainedMarks(),exam.getMaxMarks())); result.setPassed(r.obtainedMarks()>=exam.getPassMarks()); result.setRemarks(r.remarks());
        return resultDto(resultRepository.save(result));
    }
    private String grade(double marks,double max) {
        double p=marks*100.0/max;
        if(p>=90)return "A+"; if(p>=80)return "A"; if(p>=70)return "B+"; if(p>=60)return "B"; if(p>=50)return "C"; if(p>=40)return "D"; return "F";
    }
    private ExamResultResponse resultDto(ExamResult r) {
        double p=r.getObtainedMarks()*100.0/r.getExam().getMaxMarks(); Student s=r.getStudent();
        return new ExamResultResponse(r.getResultId(),r.getExam().getExamId(),r.getExam().getExamName(),s.getStudentId(),s.getUser().getFirstName()+" "+s.getUser().getLastName(),s.getEnrollmentNumber(),r.getEnrollment().getEnrollmentId(),r.getExam().getMaxMarks(),r.getObtainedMarks(),Math.round(p*100.0)/100.0,r.getGrade(),r.getPassed(),r.getRemarks());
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
