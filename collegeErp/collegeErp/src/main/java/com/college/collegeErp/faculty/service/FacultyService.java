package com.college.collegeErp.faculty.service;

import com.college.collegeErp.department.entity.Department;
import com.college.collegeErp.department.service.DepartmentService;

import com.college.collegeErp.faculty.dto.*;
import com.college.collegeErp.faculty.entity.Faculty;
import com.college.collegeErp.faculty.enums.FacultyStatus;
import com.college.collegeErp.faculty.repository.FacultyRepository;

import com.college.collegeErp.user.entity.User;
import com.college.collegeErp.user.enums.Role;
import com.college.collegeErp.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class FacultyService {

    private final FacultyRepository facultyRepository;
    private final UserRepository userRepository;
    private final DepartmentService departmentService;
    private final PasswordEncoder passwordEncoder;

    private static final SecureRandom RANDOM = new SecureRandom();

    private static final String PASSWORD_CHARS =
            "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$!";

    // CREATE FACULTY AND USER ACCOUNT
    public FacultyCreateResponse createFaculty(FacultyRequest request) {

        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "An account with this email already exists"
            );
        }

        Department department = getValidDepartment(request.departmentId());

        String temporaryPassword = generateTemporaryPassword();

        // Automatically create User account
        User user = new User();

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setEmail(email);
        user.setPhone(request.phone().trim());
        user.setPassword(passwordEncoder.encode(temporaryPassword));
        user.setRole(Role.FACULTY);
        user.setEnabled(true);
        user.setMustChangePassword(true);

        User savedUser = userRepository.save(user);

        // Automatically generate employee code
        String employeeCode = generateEmployeeCode();

        Faculty faculty = Faculty.builder()
                .employeeCode(employeeCode)
                .qualification(request.qualification().trim())
                .specialization(cleanOptional(request.specialization()))
                .experience(request.experience())
                .joiningDate(request.joiningDate())
                .designation(request.designation().trim())
                .address(cleanOptional(request.address()))
                .status(FacultyStatus.ACTIVE)
                .user(savedUser)
                .department(department)
                .isDeleted(false)
                .build();

        Faculty savedFaculty = facultyRepository.save(faculty);

        return new FacultyCreateResponse(
                mapToResponse(savedFaculty),
                temporaryPassword,
                "Faculty created successfully. Ask the faculty member to change the temporary password after login."
        );
    }

    // UPDATE FACULTY
    public FacultyResponse updateFaculty(
            Long facultyId,
            FacultyUpdateRequest request
    ) {

        Faculty faculty = getActiveFaculty(facultyId);

        Department department = getValidDepartment(request.departmentId());

        User user = faculty.getUser();

        user.setFirstName(request.firstName().trim());
        user.setLastName(request.lastName().trim());
        user.setPhone(request.phone().trim());

        faculty.setQualification(request.qualification().trim());
        faculty.setSpecialization(cleanOptional(request.specialization()));
        faculty.setExperience(request.experience());
        faculty.setJoiningDate(request.joiningDate());
        faculty.setDesignation(request.designation().trim());
        faculty.setAddress(cleanOptional(request.address()));
        faculty.setStatus(request.status());
        faculty.setDepartment(department);
        faculty.setUpdatedAt(LocalDateTime.now());

        // Disable login for inactive or resigned faculty
        user.setEnabled(
                request.status() == FacultyStatus.ACTIVE
                        || request.status() == FacultyStatus.ON_LEAVE
        );

        facultyRepository.saveAndFlush(faculty);

        return mapToResponse(faculty);
    }

    // GET THE SIGNED-IN FACULTY PROFILE
    @Transactional(readOnly = true)
    public FacultyResponse getMyProfile(String email) {
        Faculty faculty = facultyRepository.findByUserEmail(email)
                .filter(f -> !Boolean.TRUE.equals(f.getIsDeleted()))
                .orElseThrow(() -> new IllegalArgumentException("Faculty profile not found"));
        return mapToResponse(faculty);
    }

    // GET FACULTY BY ID
    @Transactional(readOnly = true)
    public FacultyResponse getFacultyById(Long facultyId) {

        return mapToResponse(getActiveFaculty(facultyId));
    }

    // GET ALL FACULTY WITH SEARCH AND FILTERS
    @Transactional(readOnly = true)
    public Page<FacultyResponse> getAllFaculty(
            String keyword,
            FacultyStatus status,
            Long departmentId,
            Pageable pageable
    ) {

        String searchKeyword =
                (keyword == null || keyword.isBlank())
                        ? null
                        : keyword.trim();

        return facultyRepository.searchFaculty(
                searchKeyword,
                status,
                departmentId,
                pageable
        ).map(this::mapToResponse);
    }

    // SOFT DELETE FACULTY
    public void deleteFaculty(Long facultyId) {

        Faculty faculty = getActiveFaculty(facultyId);

        faculty.setIsDeleted(true);

        // Prevent deleted faculty from logging in
        faculty.getUser().setEnabled(false);

        facultyRepository.save(faculty);
    }

    // RESTORE FACULTY
    public FacultyResponse restoreFaculty(Long facultyId) {

        Faculty faculty = facultyRepository.findById(facultyId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Faculty not found")
                );

        if (!Boolean.TRUE.equals(faculty.getIsDeleted())) {
            throw new IllegalArgumentException("Faculty is not deleted");
        }

        Department department = getValidDepartment(
                faculty.getDepartment().getDepartmentId()
        );

        faculty.setDepartment(department);
        faculty.setIsDeleted(false);

        // Restore login only when faculty status permits it
        faculty.getUser().setEnabled(
                faculty.getStatus() == FacultyStatus.ACTIVE
                        || faculty.getStatus() == FacultyStatus.ON_LEAVE
        );

        facultyRepository.saveAndFlush(faculty);

        return mapToResponse(faculty);
    }

    // GET ACTIVE FACULTY
    @Transactional(readOnly = true)
    public Faculty getActiveFaculty(Long facultyId) {

        return facultyRepository
                .findByFacultyIdAndIsDeletedFalse(facultyId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Faculty not found")
                );
    }

    // VALIDATE DEPARTMENT
    private Department getValidDepartment(Long departmentId) {

        Department department =
                departmentService.getActiveDepartment(departmentId);

        if (!Boolean.TRUE.equals(department.getIsActive())) {
            throw new IllegalArgumentException(
                    "Cannot assign faculty to an inactive department"
            );
        }

        return department;
    }

    // GENERATE UNIQUE EMPLOYEE CODE
    private String generateEmployeeCode() {

        String employeeCode;

        do {
            employeeCode = "FAC-" +
                    UUID.randomUUID()
                            .toString()
                            .substring(0, 8)
                            .toUpperCase(Locale.ROOT);

        } while (facultyRepository.existsByEmployeeCode(employeeCode));

        return employeeCode;
    }

    // GENERATE RANDOM TEMPORARY PASSWORD
    private String generateTemporaryPassword() {

        StringBuilder password = new StringBuilder();

        for (int i = 0; i < 12; i++) {
            int index = RANDOM.nextInt(PASSWORD_CHARS.length());
            password.append(PASSWORD_CHARS.charAt(index));
        }

        return password.toString();
    }

    // MAP ENTITY TO RESPONSE
    private FacultyResponse mapToResponse(Faculty faculty) {

        User user = faculty.getUser();
        Department department = faculty.getDepartment();

        return new FacultyResponse(
                faculty.getFacultyId(),
                faculty.getEmployeeCode(),
                user.getFirstName(),
                user.getLastName(),
                user.getFirstName() + " " + user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                faculty.getQualification(),
                faculty.getSpecialization(),
                faculty.getExperience(),
                faculty.getJoiningDate(),
                faculty.getDesignation(),
                faculty.getAddress(),
                faculty.getStatus(),
                user.getEnabled(),
                department.getDepartmentId(),
                department.getDepartmentName(),
                department.getDepartmentCode(),
                faculty.getCreatedAt(),
                faculty.getUpdatedAt()
        );
    }

    private String cleanOptional(String value) {

        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }
}