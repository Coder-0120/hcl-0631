package com.college.collegeErp.course.dto;

import jakarta.validation.constraints.*;

public record CourseUpdateRequest(

        @NotBlank(message = "Course name is required")
        @Size(max = 150)
        String courseName,

        @NotBlank(message = "Course code is required")
        @Size(max = 30)
        @Pattern(
                regexp = "^[A-Za-z0-9_-]+$",
                message = "Invalid course code format"
        )
        String courseCode,

        @Size(max = 500)
        String description,

        @NotBlank(message = "Degree level is required")
        @Pattern(
                regexp = "^(UG|PG|DIPLOMA|CERTIFICATE)$",
                flags = Pattern.Flag.CASE_INSENSITIVE,
                message = "Degree level must be UG, PG, DIPLOMA or CERTIFICATE"
        )
        String degreeLevel,

        @NotNull(message = "Duration is required")
        @Min(1)
        @Max(10)
        Integer durationYears,

        @NotNull(message = "Total semesters are required")
        @Min(1)
        @Max(20)
        Integer totalSemesters,

        @NotNull(message = "Active status is required")
        Boolean isActive,

        @NotNull(message = "Department ID is required")
        @Positive(message = "Department ID must be positive")
        Long departmentId

) {
}