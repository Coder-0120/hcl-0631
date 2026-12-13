package com.college.collegeErp.semester.dto;

import jakarta.validation.constraints.*;

public record SemesterUpdateRequest(

        @NotNull(message = "Semester number is required")
        @Min(1)
        @Max(20)
        Integer semesterNumber,

        @NotBlank(message = "Semester name is required")
        @Size(max = 50)
        String semesterName,

        @Size(max = 500)
        String description,

        @NotNull(message = "Active status is required")
        Boolean isActive,

        @NotNull(message = "Course ID is required")
        @Positive(message = "Course ID must be positive")
        Long courseId

) {
}