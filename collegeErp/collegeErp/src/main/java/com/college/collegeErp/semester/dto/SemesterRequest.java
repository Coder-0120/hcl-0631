package com.college.collegeErp.semester.dto;

import jakarta.validation.constraints.*;

public record SemesterRequest(

        @NotNull(message = "Semester number is required")
        @Min(value = 1, message = "Semester number must be at least 1")
        @Max(value = 20, message = "Semester number cannot exceed 20")
        Integer semesterNumber,

        @NotBlank(message = "Semester name is required")
        @Size(max = 50, message = "Semester name cannot exceed 50 characters")
        String semesterName,

        @Size(max = 500)
        String description,

        @NotNull(message = "Course ID is required")
        @Positive(message = "Course ID must be positive")
        Long courseId

) {
}