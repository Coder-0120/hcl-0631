
package com.college.collegeErp.department.service;

import com.college.collegeErp.department.dto.DepartmentRequest;
import com.college.collegeErp.department.dto.DepartmentUpdateRequest;
import com.college.collegeErp.department.dto.DepartmentResponse;
import com.college.collegeErp.department.entity.Department;
import com.college.collegeErp.department.repository.DepartmentRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    // CREATE
    public DepartmentResponse createDepartment(DepartmentRequest request) {

        String code = normalizeCode(request.departmentCode());

        if (departmentRepository
                .existsByDepartmentCodeIgnoreCaseAndIsDeletedFalse(code)) {
            throw new IllegalArgumentException(
                    "Department code already exists"
            );
        }

        Department department = Department.builder()
                .departmentName(request.departmentName().trim())
                .departmentCode(code)
                .description(request.description())
                .isActive(true)
                .isDeleted(false)
                .build();

        return mapToResponse(departmentRepository.save(department));
    }

    // UPDATE
    public DepartmentResponse updateDepartment(
            Long departmentId,
            DepartmentUpdateRequest request) {

        Department department = getActiveDepartment(departmentId);

        String code = normalizeCode(request.departmentCode());

        if (departmentRepository
                .existsByDepartmentCodeIgnoreCaseAndIsDeletedFalseAndDepartmentIdNot(
                        code, departmentId)) {
            throw new IllegalArgumentException(
                    "Department code already exists"
            );
        }

        department.setDepartmentName(request.departmentName().trim());
        department.setDepartmentCode(code);
        department.setDescription(request.description());
        department.setIsActive(request.isActive());

        Department updatedDepartment =
                departmentRepository.saveAndFlush(department); // help to synchronize changes

        return mapToResponse(updatedDepartment);
    }

    // GET BY ID
    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long departmentId) {

        return mapToResponse(getActiveDepartment(departmentId));
    }

    // GET ALL + SEARCH + FILTER
    @Transactional(readOnly = true)
    public Page<DepartmentResponse> getDepartments(
            String keyword,
            Boolean active,
            Pageable pageable) {

        String searchKeyword =
                (keyword == null || keyword.isBlank())
                        ? null : keyword.trim();

        return departmentRepository.searchDepartments(
                searchKeyword,
                active,
                pageable
        ).map(this::mapToResponse);
    }

    // SOFT DELETE
    public void deleteDepartment(Long departmentId) {

        Department department = getActiveDepartment(departmentId);

        department.setIsDeleted(true);

        departmentRepository.save(department);
    }

    // RESTORE DELETED DEPARTMENT
    public DepartmentResponse restoreDepartment(Long departmentId) {

        Department department = departmentRepository
                .findById(departmentId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Department not found"
                        )
                );

        if (!Boolean.TRUE.equals(department.getIsDeleted())) {
            throw new IllegalArgumentException(
                    "Department is not deleted"
            );
        }

        if (departmentRepository
                .existsByDepartmentCodeIgnoreCaseAndIsDeletedFalse(
                        department.getDepartmentCode())) {
            throw new IllegalArgumentException(
                    "Another active department already uses this code"
            );
        }

        department.setIsDeleted(false);

        return mapToResponse(departmentRepository.save(department));
    }

    // GET DEPARTMENT ENTITY FOR INTERNAL USE
    @Transactional(readOnly = true)
    public Department getActiveDepartment(Long departmentId) {

        return departmentRepository
                .findByDepartmentIdAndIsDeletedFalse(departmentId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Department not found"
                        )
                );
    }

    // ENTITY TO RESPONSE DTO
    private DepartmentResponse mapToResponse(Department department) {

        return new DepartmentResponse(
                department.getDepartmentId(),
                department.getDepartmentName(),
                department.getDepartmentCode(),
                department.getDescription(),
                department.getIsActive(),
                department.getCreatedAt(),
                department.getUpdatedAt()
        );
    }

    private String normalizeCode(String code) {
        return code.trim().toUpperCase();
    }
}
