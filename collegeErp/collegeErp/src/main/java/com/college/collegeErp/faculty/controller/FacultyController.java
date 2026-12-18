package com.college.collegeErp.faculty.controller;

import com.college.collegeErp.faculty.dto.*;
import com.college.collegeErp.faculty.enums.FacultyStatus;
import com.college.collegeErp.faculty.service.FacultyService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/faculty")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class FacultyController {

    private final FacultyService facultyService;

    // SELF-SERVICE PROFILE FOR THE SIGNED-IN FACULTY MEMBER
    @GetMapping("/me")
    @PreAuthorize("hasRole('FACULTY')")
    public ResponseEntity<FacultyResponse> getMyProfile(
            org.springframework.security.core.Authentication authentication
    ) {
        return ResponseEntity.ok(facultyService.getMyProfile(authentication.getName()));
    }

    // CREATE FACULTY
    @PostMapping
    public ResponseEntity<FacultyCreateResponse> createFaculty(
            @Valid @RequestBody FacultyRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(facultyService.createFaculty(request));
    }

    // UPDATE FACULTY
    @PutMapping("/{id}")
    public ResponseEntity<FacultyResponse> updateFaculty(
            @PathVariable Long id,
            @Valid @RequestBody FacultyUpdateRequest request
    ) {

        return ResponseEntity.ok(
                facultyService.updateFaculty(id, request)
        );
    }

    // GET FACULTY BY ID
    @GetMapping("/{id}")
    public ResponseEntity<FacultyResponse> getFacultyById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                facultyService.getFacultyById(id)
        );
    }

    // GET ALL FACULTY
    @GetMapping
    public ResponseEntity<Page<FacultyResponse>> getAllFaculty(

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            FacultyStatus status,

            @RequestParam(required = false)
            Long departmentId,

            @PageableDefault(
                    size = 10,
                    sort = "employeeCode",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable
    ) {

        return ResponseEntity.ok(
                facultyService.getAllFaculty(
                        keyword,
                        status,
                        departmentId,
                        pageable
                )
        );
    }

    // SOFT DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteFaculty(
            @PathVariable Long id
    ) {

        facultyService.deleteFaculty(id);

        return ResponseEntity.noContent().build();
    }

    // RESTORE
    @PatchMapping("/{id}/restore")
    public ResponseEntity<FacultyResponse> restoreFaculty(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                facultyService.restoreFaculty(id)
        );
    }
}