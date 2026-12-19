package com.college.collegeErp.subject.dto;

import com.college.collegeErp.subject.enums.SubjectType;

import java.time.LocalDateTime;

public record SubjectResponse(

        Long subjectId,

        String subjectName,

        String subjectCode,

        String description,

        Integer credits,

        SubjectType subjectType,

        Boolean isActive,

        Long courseId,

        String courseName,

        Long departmentId,

        Long semesterId,

        Integer semesterNumber,

        String semesterName,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}