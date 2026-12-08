package com.college.collegeErp.enrollment.dto;

import com.college.collegeErp.enrollment.enums.EnrollmentStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record EnrollmentUpdateRequest(

        @NotBlank
        @Pattern(regexp = "^\\d{4}-\\d{4}$")
        String academicYear,

        @NotNull
        LocalDate enrollmentDate,

        @NotNull
        EnrollmentStatus status
) {}