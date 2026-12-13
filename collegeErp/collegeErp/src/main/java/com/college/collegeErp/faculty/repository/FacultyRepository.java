package com.college.collegeErp.faculty.repository;

import com.college.collegeErp.faculty.entity.Faculty;
import com.college.collegeErp.faculty.enums.FacultyStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {

    Optional<Faculty> findByFacultyIdAndIsDeletedFalse(Long facultyId);

    boolean existsByEmployeeCode(String employeeCode);

    boolean existsByUserUserId(Long userId);
    Optional<Faculty> findByUserEmail(String email);

    @Query("""
            SELECT f FROM Faculty f
            JOIN FETCH f.user
            JOIN FETCH f.department
            WHERE f.isDeleted = false
            AND (
                :keyword IS NULL
                OR LOWER(f.employeeCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(f.user.firstName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(f.user.lastName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(f.user.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (:status IS NULL OR f.status = :status)
            AND (:departmentId IS NULL OR f.department.departmentId = :departmentId)
            """)
    Page<Faculty> searchFaculty(
            @Param("keyword") String keyword,
            @Param("status") FacultyStatus status,
            @Param("departmentId") Long departmentId,
            Pageable pageable
    );
}