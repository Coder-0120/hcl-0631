package com.college.collegeErp.facultySubject.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record AssignmentResponse(

        Long assignmentId,

        Long facultyId,
        String employeeCode,
        String facultyName,

        Long subjectId,
        String subjectName,
        String subjectCode,

        Long departmentId,
        String departmentName,

        Long courseId,
        String courseName,

        Long semesterId,
        Integer semesterNumber,

        String academicYear,
        String section,
        LocalDate assignedDate,

        Boolean isActive,

        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {}