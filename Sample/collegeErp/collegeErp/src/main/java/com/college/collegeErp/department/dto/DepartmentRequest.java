
package com.college.collegeErp.department.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DepartmentRequest(

        @NotBlank(message = "Department name is required")
        @Size(max = 100, message = "Department name cannot exceed 100 characters")
        String departmentName,

        @NotBlank(message = "Department code is required")
        @Size(max = 20, message = "Department code cannot exceed 20 characters")
        @Pattern(
                regexp = "^[A-Za-z0-9_-]+$",
                message = "Department code can contain only letters, numbers, hyphens and underscores"
        )
        String departmentCode,

        @Size(max = 500, message = "Description cannot exceed 500 characters")
        String description

) {}
