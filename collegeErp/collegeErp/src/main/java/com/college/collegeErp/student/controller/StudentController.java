package com.college.collegeErp.student.controller;

import com.college.collegeErp.student.dto.*;
import com.college.collegeErp.student.enums.StudentStatus;
import com.college.collegeErp.student.service.StudentService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/students")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class StudentController {

    private final StudentService studentService;

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public StudentResponse getMyProfile(org.springframework.security.core.Authentication authentication) {
        return studentService.getMyProfile(authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudentCreateResponse createStudent(
            @Valid @RequestBody StudentRequest request) {
        return studentService.createStudent(request);
    }

    @GetMapping
    public List<StudentResponse> getAllStudents() {
        return studentService.getAllStudents();
    }

    @GetMapping("/{id}")
    public StudentResponse getStudent(@PathVariable Long id) {
        return studentService.getStudent(id);
    }

    @PutMapping("/{id}")
    public StudentResponse updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentUpdateRequest request) {
        return studentService.updateStudent(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
    }

    @PatchMapping("/{id}/restore")
    public StudentResponse restoreStudent(@PathVariable Long id) {
        return studentService.restoreStudent(id);
    }

    @GetMapping("/course/{courseId}")
    public List<StudentResponse> getStudentsByCourse(
            @PathVariable Long courseId) {
        return studentService.getStudentsByCourse(courseId);
    }

    @GetMapping("/status/{status}")
    public List<StudentResponse> getStudentsByStatus(
            @PathVariable StudentStatus status) {
        return studentService.getStudentsByStatus(status);
    }
}