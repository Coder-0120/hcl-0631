package com.college.collegeErp.course.controller;

import com.college.collegeErp.course.dto.*;
import com.college.collegeErp.course.service.CourseService;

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
@RequestMapping("/api/v1/courses")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
public class CourseController {

    private final CourseService courseService;

    // CREATE COURSE
    @PostMapping
    public ResponseEntity<CourseResponse> createCourse(
            @Valid @RequestBody CourseRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(courseService.createCourse(request));
    }

    // UPDATE COURSE
    @PutMapping("/{id}")
    public ResponseEntity<CourseResponse> updateCourse(
            @PathVariable Long id,
            @Valid @RequestBody CourseUpdateRequest request
    ) {

        return ResponseEntity.ok(
                courseService.updateCourse(id, request)
        );
    }

    // GET COURSE BY ID
    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourseById(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                courseService.getCourseById(id)
        );
    }

    // GET ALL COURSES
    @GetMapping
    public ResponseEntity<Page<CourseResponse>> getCourses(

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            Boolean active,

            @RequestParam(required = false)
            Long departmentId,

            @PageableDefault(
                    size = 10,
                    sort = "courseName",
                    direction = Sort.Direction.ASC
            )
            Pageable pageable
    ) {

        return ResponseEntity.ok(
                courseService.getCourses(
                        keyword,
                        active,
                        departmentId,
                        pageable
                )
        );
    }

    // SOFT DELETE COURSE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(
            @PathVariable Long id
    ) {

        courseService.deleteCourse(id);

        return ResponseEntity.noContent().build();
    }

    // RESTORE COURSE
    @PatchMapping("/{id}/restore")
    public ResponseEntity<CourseResponse> restoreCourse(
            @PathVariable Long id
    ) {

        return ResponseEntity.ok(
                courseService.restoreCourse(id)
        );
    }
}