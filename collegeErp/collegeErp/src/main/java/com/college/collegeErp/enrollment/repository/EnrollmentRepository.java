package com.college.collegeErp.enrollment.repository;

import com.college.collegeErp.enrollment.entity.Enrollment;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository
        extends JpaRepository<Enrollment, Long> {

    Optional<Enrollment> findByEnrollmentIdAndIsDeletedFalse(
            Long enrollmentId
    );

    Optional<Enrollment> findByEnrollmentIdAndIsDeletedTrue(
            Long enrollmentId
    );

    boolean existsByStudentStudentIdAndStatusAndIsDeletedFalse(
            Long studentId,
            EnrollmentStatus status
    );

    boolean existsByStudentStudentIdAndSemesterSemesterIdAndAcademicYearAndIsDeletedFalse(
            Long studentId,
            Long semesterId,
            String academicYear
    );

    List<Enrollment> findAllByIsDeletedFalse();

    long countBySemesterSemesterIdAndStatusAndIsDeletedFalse(Long semesterId, EnrollmentStatus status);

    List<Enrollment> findAllByStudentStudentIdAndIsDeletedFalseOrderByEnrollmentDateDesc(
            Long studentId
    );

    List<Enrollment> findAllByStatusAndIsDeletedFalse(
            EnrollmentStatus status
    );
    Optional<Enrollment>
    findFirstByStudentStudentIdAndStatusAndIsDeletedFalseOrderByCreatedAtDesc(
            Long studentId, EnrollmentStatus status
    );
}