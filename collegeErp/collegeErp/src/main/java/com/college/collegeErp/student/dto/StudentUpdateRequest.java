package com.college.collegeErp.student.dto;

import com.college.collegeErp.student.enums.Gender;
import com.college.collegeErp.student.enums.StudentStatus;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record StudentUpdateRequest(

        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotBlank String phone,

        @NotNull LocalDate dateOfBirth,
        @NotNull Gender gender,

        @NotBlank String guardianName,
        @NotBlank String guardianPhone,
        @Email String guardianEmail,
        @NotBlank String guardianRelation,

        @NotNull StudentStatus status,
        @NotNull Long courseId,
        @Size(max = 20) String section
) {}