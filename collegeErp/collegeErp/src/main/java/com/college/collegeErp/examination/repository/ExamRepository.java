package com.college.collegeErp.examination.repository;

import com.college.collegeErp.examination.entity.Exam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ExamRepository extends JpaRepository<Exam, Long> {
    List<Exam> findAllByOrderByExamDateDesc();
    List<Exam> findAllByAssignmentAssignmentIdOrderByExamDateDesc(Long assignmentId);
    List<Exam> findAllBySessionSessionIdOrderByExamDateAsc(Long sessionId);
}
