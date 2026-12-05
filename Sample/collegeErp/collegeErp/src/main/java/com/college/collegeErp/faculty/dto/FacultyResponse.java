package com.college.collegeErp.faculty.dto;

import com.college.collegeErp.faculty.enums.FacultyStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record FacultyResponse(

        Long facultyId,

        String employeeCode,

        String firstName,

        String lastName,

        String fullName,

        String email,

        String phone,

        String qualification,

        String specialization,

        Integer experience,

        LocalDate joiningDate,

        String designation,

        String address,

        FacultyStatus status,

        Boolean accountEnabled,

        Long departmentId,

        String departmentName,

        String departmentCode,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}