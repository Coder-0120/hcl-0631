
package com.college.collegeErp.department.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record DepartmentUpdateRequest(

        @NotBlank(message = "Department name is required")
        @Size(max = 100)
        String departmentName,

        @NotBlank(message = "Department code is required")
        @Size(max = 20)
        @Pattern(
                regexp = "^[A-Za-z0-9_-]+$",
                message = "Invalid department code format"
        )
        String departmentCode,

        @Size(max = 500)
        String description,

        @NotNull(message = "Active status is required")
        Boolean isActive

) {}
