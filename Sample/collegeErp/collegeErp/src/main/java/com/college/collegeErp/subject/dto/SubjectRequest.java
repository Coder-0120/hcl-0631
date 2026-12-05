package com.college.collegeErp.subject.dto;

import com.college.collegeErp.subject.enums.SubjectType;
import jakarta.validation.constraints.*;

public record SubjectRequest(

        @NotBlank(message = "Subject name is required")
        @Size(max = 150)
        String subjectName,

        @NotBlank(message = "Subject code is required")
        @Size(max = 30)
        @Pattern(
                regexp = "^[A-Za-z0-9_-]+$",
                message = "Subject code can contain only letters, numbers, hyphens and underscores"
        )
        String subjectCode,

        @Size(max = 500)
        String description,

        @NotNull(message = "Credits are required")
        @Min(value = 1, message = "Credits must be at least 1")
        @Max(value = 20, message = "Credits cannot exceed 20")
        Integer credits,

        @NotNull(message = "Subject type is required")
        SubjectType subjectType,

        @NotNull(message = "Course ID is required")
        @Positive(message = "Course ID must be positive")
        Long courseId,

        @NotNull(message = "Semester ID is required")
        @Positive(message = "Semester ID must be positive")
        Long semesterId

) {
}