package com.college.collegeErp.result.repository;
import com.college.collegeErp.result.entity.ExamResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface ExamResultRepository extends JpaRepository<ExamResult, Long> {
    Optional<ExamResult> findByExamExamIdAndStudentStudentId(Long examId, Long studentId);
    List<ExamResult> findAllByExamExamIdOrderByStudentEnrollmentNumberAsc(Long examId);
    List<ExamResult> findAllByStudentStudentIdOrderByCreatedAtDesc(Long studentId);
}
