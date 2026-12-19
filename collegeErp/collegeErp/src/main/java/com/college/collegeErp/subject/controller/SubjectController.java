package com.college.collegeErp.subject.controller;

import com.college.collegeErp.subject.dto.*;
import com.college.collegeErp.subject.enums.SubjectType;
import com.college.collegeErp.subject.service.SubjectService;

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
@RequestMapping("/api/v1/subjects")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class SubjectController {

    private final SubjectService subjectService;

    // CREATE
    @PostMapping
    public ResponseEntity<SubjectResponse> createSubject(
            @Valid @RequestBody SubjectRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(subjectService.createSubject(request));
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<SubjectResponse> updateSubject(
            @PathVariable Long id,
            @Valid @RequestBody SubjectUpdateRequest request
    ) {

        return ResponseEntity.ok(
                subjectService.updateSubject(id, request)
        );
    }

    // GET BY ID
    @GetMapping("/{id}")
    public ResponseEntity<SubjectResponse> getSubjectById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                subjectService.getSubjectById(id)
        );
    }

    // GET ALL WITH FILTERS
    @GetMapping
    public ResponseEntity<Page<SubjectResponse>> getSubjects(

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            Boolean active,

            @RequestParam(required = false)
            Long departmentId,

            @RequestParam(required = false)
            Long courseId,

            @RequestParam(required = false)
            Long semesterId,

            @RequestParam(required = false)
            SubjectType subjectType,

            @PageableDefault(
                    size = 10,
                    sort = "subjectName",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable
    ) {

        return ResponseEntity.ok(
                subjectService.getSubjects(
                        keyword,
                        active,
                        departmentId,
                        courseId,
                        semesterId,
                        subjectType,
                        pageable
                )
        );
    }

    // SOFT DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSubject(
            @PathVariable Long id
    ) {

        subjectService.deleteSubject(id);

        return ResponseEntity.noContent().build();
    }

    // RESTORE
    @PatchMapping("/{id}/restore")
    public ResponseEntity<SubjectResponse> restoreSubject(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                subjectService.restoreSubject(id)
        );
    }
}