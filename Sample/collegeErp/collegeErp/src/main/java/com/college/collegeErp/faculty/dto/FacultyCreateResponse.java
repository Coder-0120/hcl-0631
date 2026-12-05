package com.college.collegeErp.faculty.dto;

public record FacultyCreateResponse(

        FacultyResponse faculty,

        String temporaryPassword,

        String message

) {
}