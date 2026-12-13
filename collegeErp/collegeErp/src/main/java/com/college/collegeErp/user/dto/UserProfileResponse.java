package com.college.collegeErp.user.dto;

public record UserProfileResponse(

        Long userId,
        String firstName,
        String lastName,
        String email,
        String phone,
        String role,
        Boolean enabled,
        Boolean mustChangePassword

) {}