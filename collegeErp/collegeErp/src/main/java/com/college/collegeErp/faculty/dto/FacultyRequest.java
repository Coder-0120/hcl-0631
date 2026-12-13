package com.college.collegeErp.faculty.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record FacultyRequest(

        @NotBlank(message = "First name is required")
        @Size(max = 100)
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 100)
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        @Size(max = 150)
        String email,

        @NotBlank(message = "Phone is required")
        @Size(min = 10, max = 15, message = "Phone must contain 10 to 15 characters")
        String phone,

        @NotBlank(message = "Qualification is required")
        @Size(max = 100)
        String qualification,

        @Size(max = 150)
        String specialization,

        @NotNull(message = "Experience is required")
        @Min(value = 0, message = "Experience cannot be negative")
        @Max(value = 60, message = "Experience cannot exceed 60 years")
        Integer experience,

        @NotNull(message = "Joining date is required")
        @PastOrPresent(message = "Joining date cannot be in the future")
        LocalDate joiningDate,

        @NotBlank(message = "Designation is required")
        @Size(max = 100)
        String designation,

        @Size(max = 500)
        String address,

        @NotNull(message = "Department ID is required")
        @Positive(message = "Department ID must be positive")
        Long departmentId

) {
}