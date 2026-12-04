package com.college.collegeErp.auth.dto;

public record LoginResponse(

        String token,
        String tokenType,
        Long userId,
        String firstName,
        String lastName,
        String email,
        String role,
        boolean mustChangePassword

) {}