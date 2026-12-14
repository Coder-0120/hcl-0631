package com.college.collegeErp.user.controller;

import com.college.collegeErp.security.AppUserDetails;
import com.college.collegeErp.user.dto.UserProfileResponse;
import com.college.collegeErp.auth.service.AuthService;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class UserController {

    private final AuthService authService;

    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> getMyProfile(

            @AuthenticationPrincipal AppUserDetails userDetails) {

        return ResponseEntity.ok(
                authService.getProfile(userDetails)
        );
    }
}