package com.college.collegeErp.student.dto;

public record StudentCreateResponse(
        StudentResponse student,
        String temporaryPassword,
        String message
) {}