
package com.college.collegeErp.department.repository;

import com.college.collegeErp.department.entity.Department;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface DepartmentRepository
        extends JpaRepository<Department, Long> {

    Optional<Department> findByDepartmentIdAndIsDeletedFalse(
            Long departmentId
    );

    boolean existsByDepartmentCodeIgnoreCaseAndIsDeletedFalse(
            String departmentCode
    );

    boolean existsByDepartmentCodeIgnoreCaseAndIsDeletedFalseAndDepartmentIdNot(
            String departmentCode,
            Long departmentId
    );

    @Query("""
            SELECT d FROM Department d
            WHERE d.isDeleted = false
            AND (
                :keyword IS NULL
                OR LOWER(d.departmentName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                OR LOWER(d.departmentCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
            )
            AND (
                :active IS NULL
                OR d.isActive = :active
            )
            """)
    Page<Department> searchDepartments(
            @Param("keyword") String keyword,
            @Param("active") Boolean active,
            Pageable pageable
    );
}
