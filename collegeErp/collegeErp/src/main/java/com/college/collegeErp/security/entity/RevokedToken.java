package com.college.collegeErp.security.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "revoked_tokens",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_revoked_token_jti",
                columnNames = "jti"
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevokedToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 36)
    private String jti;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime revokedAt;

    @PrePersist
    public void onCreate() {
        revokedAt = LocalDateTime.now();
    }
}