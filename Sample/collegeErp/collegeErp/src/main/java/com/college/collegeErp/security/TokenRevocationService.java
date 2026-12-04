package com.college.collegeErp.security;

import com.college.collegeErp.security.entity.RevokedToken;
import com.college.collegeErp.security.repository.RevokedTokenRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Date;

@Service
@RequiredArgsConstructor
public class TokenRevocationService {

    private final RevokedTokenRepository repository;

    @Transactional
    public void revokeToken(String jti, Date expiration) {

        if (jti == null || expiration == null) {
            throw new IllegalArgumentException("Invalid token");
        }

        if (repository.existsByJtiAndExpiresAtAfter(
                jti, LocalDateTime.now())) {
            return;
        }

        LocalDateTime expiry = LocalDateTime.ofInstant(
                expiration.toInstant(),
                java.time.ZoneId.systemDefault()
        );

        repository.save(
                RevokedToken.builder()
                        .jti(jti)
                        .expiresAt(expiry)
                        .build()
        );
    }

    public boolean isRevoked(String jti) {

        if (jti == null) {
            return true;
        }

        return repository.existsByJtiAndExpiresAtAfter(
                jti,
                LocalDateTime.now()
        );
    }
}