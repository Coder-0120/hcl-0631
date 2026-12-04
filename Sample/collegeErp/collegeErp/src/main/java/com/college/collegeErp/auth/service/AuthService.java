package com.college.collegeErp.auth.service;

import com.college.collegeErp.auth.dto.LoginRequest;
import com.college.collegeErp.auth.dto.LoginResponse;
import com.college.collegeErp.auth.dto.PasswordChangeRequest;

import com.college.collegeErp.security.AppUserDetails;
import com.college.collegeErp.security.JwtService;
import com.college.collegeErp.security.TokenRevocationService;

import com.college.collegeErp.user.dto.UserProfileResponse;
import com.college.collegeErp.user.entity.User;
import com.college.collegeErp.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;

    private final JwtService jwtService;

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final TokenRevocationService revocationService;

    public LoginResponse login(LoginRequest request) {

        var authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.email(),
                        request.password()
                )
        );

        AppUserDetails userDetails =
                (AppUserDetails) authentication.getPrincipal();

        User user = userDetails.getUser();

        String token = jwtService.generateToken(user);

        return new LoginResponse(
                token,
                "Bearer",
                user.getUserId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole().name(),
                Boolean.TRUE.equals(user.getMustChangePassword())
        );
    }

    @Transactional
    public void changePassword(
            AppUserDetails userDetails,
            PasswordChangeRequest request,
            String currentToken) {

        User user = userRepository.findById(
                userDetails.getUser().getUserId()
        ).orElseThrow(() ->
                new IllegalArgumentException("User not found")
        );

        if (!passwordEncoder.matches(
                request.currentPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect"
            );
        }

        if (passwordEncoder.matches(
                request.newPassword(),
                user.getPassword())) {

            throw new IllegalArgumentException(
                    "New password must be different"
            );
        }

        user.setPassword(
                passwordEncoder.encode(request.newPassword())
        );

        user.setMustChangePassword(false);

        userRepository.save(user);

        // Invalidate the token used for password change.
        String jti = jwtService.extractJti(currentToken);

        Date expiration = jwtService.extractExpiration(currentToken);

        revocationService.revokeToken(jti, expiration);
    }

    @Transactional
    public void logout(String token) {

        String jti = jwtService.extractJti(token);

        Date expiration = jwtService.extractExpiration(token);

        revocationService.revokeToken(jti, expiration);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(
            AppUserDetails userDetails) {

        User user = userRepository.findById(
                userDetails.getUser().getUserId()
        ).orElseThrow(() ->
                new IllegalArgumentException("User not found")
        );

        return new UserProfileResponse(
                user.getUserId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getEnabled(),
                user.getMustChangePassword()
        );
    }
}