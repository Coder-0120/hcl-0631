package com.college.collegeErp.facultySubject.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record AssignmentUpdateRequest(

        @NotNull
        @Positive
        Long facultyId,

        @NotNull
        @Positive
        Long subjectId,

        @NotBlank
        @Pattern(regexp = "^\\d{4}-\\d{4}$")
        String academicYear,

        @NotBlank
        @Size(max = 20)
        String section,

        @NotNull
        LocalDate assignedDate,

        @NotNull
        Boolean isActive

) {}