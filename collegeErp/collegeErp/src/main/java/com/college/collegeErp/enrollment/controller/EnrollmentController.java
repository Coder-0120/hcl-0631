package com.college.collegeErp.enrollment.controller;

import com.college.collegeErp.enrollment.dto.*;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;
import com.college.collegeErp.enrollment.service.EnrollmentService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/enrollments")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EnrollmentResponse createEnrollment(
            @Valid @RequestBody EnrollmentRequest request) {
        return enrollmentService.createEnrollment(request);
    }

    @GetMapping
    public List<EnrollmentResponse> getAllEnrollments() {
        return enrollmentService.getAllEnrollments();
    }

    @GetMapping("/{id}")
    public EnrollmentResponse getEnrollment(@PathVariable Long id) {
        return enrollmentService.getEnrollment(id);
    }

    @GetMapping("/student/{studentId}")
    public List<EnrollmentResponse> getStudentHistory(
            @PathVariable Long studentId) {
        return enrollmentService.getStudentHistory(studentId);
    }

    @GetMapping("/status/{status}")
    public List<EnrollmentResponse> getByStatus(
            @PathVariable EnrollmentStatus status) {
        return enrollmentService.getByStatus(status);
    }

    @PutMapping("/{id}")
    public EnrollmentResponse updateEnrollment(
            @PathVariable Long id,
            @Valid @RequestBody EnrollmentUpdateRequest request) {
        return enrollmentService.updateEnrollment(id, request);
    }

    @PatchMapping("/{id}/complete")
    public EnrollmentResponse completeEnrollment(@PathVariable Long id) {
        return enrollmentService.completeEnrollment(id);
    }

    @PostMapping("/{id}/promote")
    public EnrollmentResponse promoteStudent(
            @PathVariable Long id,
            @Valid @RequestBody PromotionRequest request) {
        return enrollmentService.promoteStudent(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEnrollment(@PathVariable Long id) {
        enrollmentService.deleteEnrollment(id);
    }

    @PatchMapping("/{id}/restore")
    public EnrollmentResponse restoreEnrollment(@PathVariable Long id) {
        return enrollmentService.restoreEnrollment(id);
    }
}