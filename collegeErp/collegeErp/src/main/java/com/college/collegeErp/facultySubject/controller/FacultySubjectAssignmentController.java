package com.college.collegeErp.facultySubject.controller;

import com.college.collegeErp.facultySubject.dto.*;
import com.college.collegeErp.facultySubject.service.FacultySubjectAssignmentService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/faculty-subject-assignments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class FacultySubjectAssignmentController {

    private final FacultySubjectAssignmentService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentResponse create(
            @Valid @RequestBody AssignmentRequest request) {
        return service.createAssignment(request);
    }

    @GetMapping
    public List<AssignmentResponse> getAll() {
        return service.getAllAssignments();
    }

    @GetMapping("/{id}")
    public AssignmentResponse getById(@PathVariable Long id) {
        return service.getAssignment(id);
    }

    @GetMapping("/faculty/{facultyId}")
    public List<AssignmentResponse> getByFaculty(
            @PathVariable Long facultyId) {
        return service.getByFaculty(facultyId);
    }

    @GetMapping("/subject/{subjectId}")
    public List<AssignmentResponse> getBySubject(
            @PathVariable Long subjectId) {
        return service.getBySubject(subjectId);
    }

    @GetMapping("/academic-year/{year}")
    public List<AssignmentResponse> getByAcademicYear(
            @PathVariable String year) {
        return service.getByAcademicYear(year);
    }

    @PutMapping("/{id}")
    public AssignmentResponse update(
            @PathVariable Long id,
            @Valid @RequestBody AssignmentUpdateRequest request) {
        return service.updateAssignment(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.deleteAssignment(id);
    }

    @PatchMapping("/{id}/restore")
    public AssignmentResponse restore(@PathVariable Long id) {
        return service.restoreAssignment(id);
    }
}