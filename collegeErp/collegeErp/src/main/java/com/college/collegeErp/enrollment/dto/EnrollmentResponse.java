package com.college.collegeErp.enrollment.dto;

import com.college.collegeErp.enrollment.enums.EnrollmentStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record EnrollmentResponse(

        Long enrollmentId,

        Long studentId,
        String enrollmentNumber,
        String studentName,

        Long semesterId,
        String semesterName,
        Integer semesterNumber,

        Long courseId,
        String courseName,

        String academicYear,
        LocalDate enrollmentDate,
        EnrollmentStatus status,

        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}