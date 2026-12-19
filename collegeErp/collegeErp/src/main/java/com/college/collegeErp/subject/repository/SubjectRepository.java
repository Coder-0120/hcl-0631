package com.college.collegeErp.subject.repository;

import com.college.collegeErp.subject.entity.Subject;
import com.college.collegeErp.subject.enums.SubjectType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SubjectRepository extends JpaRepository<Subject, Long> {

    java.util.List<Subject> findAllBySemesterSemesterIdAndIsDeletedFalseAndIsActiveTrue(Long semesterId);

    Optional<Subject> findBySubjectIdAndIsDeletedFalse(Long subjectId);

    boolean existsByCourseCourseIdAndSubjectCodeIgnoreCaseAndIsDeletedFalse(
            Long courseId,
            String subjectCode
    );

    boolean existsByCourseCourseIdAndSubjectCodeIgnoreCaseAndIsDeletedFalseAndSubjectIdNot(
            Long courseId,
            String subjectCode,
            Long subjectId
    );

    @Query("""
            SELECT s FROM Subject s
            WHERE s.isDeleted = false

            AND (
                :keyword IS NULL
                OR LOWER(s.subjectName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(s.subjectCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )

            AND (:active IS NULL OR s.isActive = :active)

            AND (:departmentId IS NULL OR s.course.department.departmentId = :departmentId)

            AND (:courseId IS NULL OR s.course.courseId = :courseId)

            AND (:semesterId IS NULL OR s.semester.semesterId = :semesterId)

            AND (:subjectType IS NULL OR s.subjectType = :subjectType)
            """)
    Page<Subject> searchSubjects(
            @Param("keyword") String keyword,
            @Param("active") Boolean active,
            @Param("departmentId") Long departmentId,
            @Param("courseId") Long courseId,
            @Param("semesterId") Long semesterId,
            @Param("subjectType") SubjectType subjectType,
            Pageable pageable
    );
}