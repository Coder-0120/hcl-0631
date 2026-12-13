package com.college.collegeErp.subject.dto;

import com.college.collegeErp.subject.enums.SubjectType;
import jakarta.validation.constraints.*;

public record SubjectUpdateRequest(

        @NotBlank(message = "Subject name is required")
        @Size(max = 150)
        String subjectName,

        @NotBlank(message = "Subject code is required")
        @Size(max = 30)
        @Pattern(
                regexp = "^[A-Za-z0-9_-]+$",
                message = "Invalid subject code format"
        )
        String subjectCode,

        @Size(max = 500)
        String description,

        @NotNull(message = "Credits are required")
        @Min(1)
        @Max(20)
        Integer credits,

        @NotNull(message = "Subject type is required")
        SubjectType subjectType,

        @NotNull(message = "Active status is required")
        Boolean isActive,

        @NotNull(message = "Course ID is required")
        @Positive
        Long courseId,

        @NotNull(message = "Semester ID is required")
        @Positive
        Long semesterId

) {
}