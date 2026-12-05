package com.college.collegeErp.semester.repository;

import com.college.collegeErp.semester.entity.Semester;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SemesterRepository extends JpaRepository<Semester, Long> {

    Optional<Semester> findBySemesterIdAndIsDeletedFalse(Long semesterId);

    boolean existsByCourseCourseIdAndSemesterNumberAndIsDeletedFalse(
            Long courseId,
            Integer semesterNumber
    );

    boolean existsByCourseCourseIdAndSemesterNumberAndIsDeletedFalseAndSemesterIdNot(
            Long courseId,
            Integer semesterNumber,
            Long semesterId
    );

    @Query("""
            SELECT s FROM Semester s
            WHERE s.isDeleted = false
            AND (
                :keyword IS NULL
                OR LOWER(s.semesterName) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (:active IS NULL OR s.isActive = :active)
            AND (:courseId IS NULL OR s.course.courseId = :courseId)
            """)
    Page<Semester> searchSemesters(
            @Param("keyword") String keyword,
            @Param("active") Boolean active,
            @Param("courseId") Long courseId,
            Pageable pageable
    );
}