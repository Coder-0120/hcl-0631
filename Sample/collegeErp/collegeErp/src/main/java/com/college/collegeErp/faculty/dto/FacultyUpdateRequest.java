package com.college.collegeErp.faculty.dto;

import com.college.collegeErp.faculty.enums.FacultyStatus;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record FacultyUpdateRequest(

        @NotBlank(message = "First name is required")
        @Size(max = 100)
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 100)
        String lastName,

        @NotBlank(message = "Phone is required")
        @Size(min = 10, max = 15)
        String phone,

        @NotBlank(message = "Qualification is required")
        @Size(max = 100)
        String qualification,

        @Size(max = 150)
        String specialization,

        @NotNull(message = "Experience is required")
        @Min(0)
        @Max(60)
        Integer experience,

        @NotNull(message = "Joining date is required")
        @PastOrPresent
        LocalDate joiningDate,

        @NotBlank(message = "Designation is required")
        @Size(max = 100)
        String designation,

        @Size(max = 500)
        String address,

        @NotNull(message = "Faculty status is required")
        FacultyStatus status,

        @NotNull(message = "Department ID is required")
        @Positive
        Long departmentId

) {
}