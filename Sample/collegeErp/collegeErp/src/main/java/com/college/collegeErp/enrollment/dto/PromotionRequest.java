package com.college.collegeErp.enrollment.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record PromotionRequest(

        @NotNull
        Long nextSemesterId,

        @NotBlank
        @Pattern(regexp = "^\\d{4}-\\d{4}$")
        String academicYear,

        @NotNull
        LocalDate enrollmentDate
) {}