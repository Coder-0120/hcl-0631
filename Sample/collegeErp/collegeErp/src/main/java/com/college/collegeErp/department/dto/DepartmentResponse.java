
package com.college.collegeErp.department.dto;

import java.time.LocalDateTime;

public record DepartmentResponse(

        Long departmentId,

        String departmentName,

        String departmentCode,

        String description,

        Boolean isActive,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {}
