package com.college.collegeErp.course.dto;

import jakarta.validation.constraints.*;

public record CourseRequest(

        @NotBlank(message = "Course name is required")
        @Size(max = 150, message = "Course name cannot exceed 150 characters")
        String courseName,

        @NotBlank(message = "Course code is required")
        @Size(max = 30, message = "Course code cannot exceed 30 characters")
        @Pattern(
                regexp = "^[A-Za-z0-9_-]+$",
                message = "Course code can contain only letters, numbers, hyphens and underscores"
        )
        String courseCode,

        @Size(max = 500, message = "Description cannot exceed 500 characters")
        String description,

        @NotBlank(message = "Degree level is required")
        @Pattern(
                regexp = "^(UG|PG|DIPLOMA|CERTIFICATE)$",
                flags = Pattern.Flag.CASE_INSENSITIVE,
                message = "Degree level must be UG, PG, DIPLOMA or CERTIFICATE"
        )
        String degreeLevel,

        @NotNull(message = "Duration is required")
        @Min(value = 1, message = "Duration must be at least 1 year")
        @Max(value = 10, message = "Duration cannot exceed 10 years")
        Integer durationYears,

        @NotNull(message = "Total semesters are required")
        @Min(value = 1, message = "At least 1 semester is required")
        @Max(value = 20, message = "Total semesters cannot exceed 20")
        Integer totalSemesters,

        @NotNull(message = "Department ID is required")
        @Positive(message = "Department ID must be positive")
        Long departmentId

) {
}