package com.college.collegeErp.security.repository;

import com.college.collegeErp.security.entity.RevokedToken;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface RevokedTokenRepository
        extends JpaRepository<RevokedToken, Long> {

    boolean existsByJtiAndExpiresAtAfter(
            String jti,
            LocalDateTime currentTime
    );
}