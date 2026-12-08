package com.college.collegeErp.enrollment.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record EnrollmentRequest(

        @NotNull
        Long studentId,

        @NotNull
        Long semesterId,

        @NotBlank
        @Pattern(regexp = "^\\d{4}-\\d{4}$",
                message = "Academic year format must be YYYY-YYYY")
        String academicYear,

        @NotNull
        LocalDate enrollmentDate
) {}