package com.college.collegeErp.examination.repository;
import com.college.collegeErp.examination.entity.ExamSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ExamSessionRepository extends JpaRepository<ExamSession,Long>{ List<ExamSession> findAllByOrderByCreatedAtDesc(); }
