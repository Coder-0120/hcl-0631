package com.college.collegeErp.student.dto;

import com.college.collegeErp.student.enums.Gender;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record StudentRequest(

        @NotBlank
        @Size(max = 50)
        String firstName,

        @NotBlank
        @Size(max = 50)
        String lastName,

        @NotBlank
        @Email
        String email,

        @NotBlank
        String phone,

        @NotNull
        LocalDate dateOfBirth,

        @NotNull
        Gender gender,

        @NotNull
        LocalDate admissionDate,

        @NotBlank
        String guardianName,

        @NotBlank
        String guardianPhone,

        @Email
        String guardianEmail,

        @NotBlank
        String guardianRelation,

        @NotNull
        Long courseId,

        Long semesterId,

        @Size(max = 20) String section
) {}