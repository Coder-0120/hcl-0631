package com.college.collegeErp.semester.controller;

import com.college.collegeErp.semester.dto.*;
import com.college.collegeErp.semester.service.SemesterService;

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
@RequestMapping("/api/v1/semesters")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class SemesterController {

    private final SemesterService semesterService;

    // CREATE
    @PostMapping
    public ResponseEntity<SemesterResponse> createSemester(
            @Valid @RequestBody SemesterRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(semesterService.createSemester(request));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<SemesterResponse> updateSemester(
            @PathVariable Long id,
            @Valid @RequestBody SemesterUpdateRequest request
    ) {

        return ResponseEntity.ok(
                semesterService.updateSemester(id, request)
        );
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<SemesterResponse> getSemesterById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                semesterService.getSemesterById(id)
        );
    }

    // GET ALL
    @GetMapping
    public ResponseEntity<Page<SemesterResponse>> getSemesters(

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            Boolean active,

            @RequestParam(required = false)
            Long courseId,

            @PageableDefault(
                    size = 10,
                    sort = "semesterNumber",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable
    ) {

        return ResponseEntity.ok(
                semesterService.getSemesters(
                        keyword,
                        active,
                        courseId,
                        pageable
                )
        );
    }

    // SOFT DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSemester(
            @PathVariable Long id
    ) {

        semesterService.deleteSemester(id);

        return ResponseEntity.noContent().build();
    }

    // RESTORE
    @PatchMapping("/{id}/restore")
    public ResponseEntity<SemesterResponse> restoreSemester(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                semesterService.restoreSemester(id)
        );
    }
}