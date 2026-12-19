package com.college.collegeErp.semester.dto;

import java.time.LocalDateTime;

public record SemesterResponse(

        Long semesterId,

        Integer semesterNumber,

        String semesterName,

        String description,

        Boolean isActive,

        Long courseId,

        String courseName,

        String courseCode,

        Long enrolledStudentCount,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}