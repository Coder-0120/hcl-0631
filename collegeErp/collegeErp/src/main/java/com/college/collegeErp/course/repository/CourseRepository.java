package com.college.collegeErp.course.repository;

import com.college.collegeErp.course.entity.Course;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {

    Optional<Course> findByCourseIdAndIsDeletedFalse(Long courseId);

    boolean existsByCourseCodeIgnoreCaseAndIsDeletedFalse(
            String courseCode
    );

    boolean existsByCourseCodeIgnoreCaseAndIsDeletedFalseAndCourseIdNot(
            String courseCode,
            Long courseId
    );

    @Query("""
            SELECT c FROM Course c
            WHERE c.isDeleted = false

            AND (
                :keyword IS NULL
                OR LOWER(c.courseName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(c.courseCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )

            AND (:active IS NULL OR c.isActive = :active)

            AND (
                :departmentId IS NULL
                OR c.department.departmentId = :departmentId
            )
            """)
    Page<Course> searchCourses(
            @Param("keyword") String keyword,
            @Param("active") Boolean active,
            @Param("departmentId") Long departmentId,
            Pageable pageable
    );
}