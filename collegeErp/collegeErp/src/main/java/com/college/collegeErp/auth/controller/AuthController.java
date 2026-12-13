package com.college.collegeErp.auth.controller;

import com.college.collegeErp.auth.dto.LoginRequest;
import com.college.collegeErp.auth.dto.LoginResponse;
import com.college.collegeErp.auth.dto.PasswordChangeRequest;
import com.college.collegeErp.auth.service.AuthService;
import com.college.collegeErp.security.AppUserDetails;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        return ResponseEntity.ok(
                authService.login(request)
        );
    }

    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(

            @AuthenticationPrincipal AppUserDetails userDetails,

            @Valid @RequestBody PasswordChangeRequest request,

            @RequestHeader(HttpHeaders.AUTHORIZATION) String header) {

        String token = header.substring(7);

        authService.changePassword(
                userDetails,
                request,
                token
        );

        return ResponseEntity.ok(
                "Password changed successfully. Please login again."
        );
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(

            @RequestHeader(HttpHeaders.AUTHORIZATION) String header) {

        String token = header.substring(7);

        authService.logout(token);

        return ResponseEntity.noContent().build();
    }
}