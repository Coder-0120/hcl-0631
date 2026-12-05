package com.college.collegeErp.course.dto;

import java.time.LocalDateTime;

public record CourseResponse(

        Long courseId,

        String courseName,

        String courseCode,

        String description,

        String degreeLevel,

        Integer durationYears,

        Integer totalSemesters,

        Boolean isActive,

        Long departmentId,

        String departmentName,

        String departmentCode,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}