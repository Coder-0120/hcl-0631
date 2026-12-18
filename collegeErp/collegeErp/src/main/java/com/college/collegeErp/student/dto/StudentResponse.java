package com.college.collegeErp.student.dto;

import com.college.collegeErp.student.enums.Gender;
import com.college.collegeErp.student.enums.StudentStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StudentResponse(
        Long studentId,
        String enrollmentNumber,
        String firstName,
        String lastName,
        String email,
        String phone,
        LocalDate dateOfBirth,
        Gender gender,
        LocalDate admissionDate,
        String guardianName,
        String guardianPhone,
        String guardianEmail,
        String guardianRelation,
        StudentStatus status,
        Long courseId,
        String courseName,
        String section,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {}