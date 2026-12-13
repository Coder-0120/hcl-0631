package com.college.collegeErp.faculty.entity;

import com.college.collegeErp.department.entity.Department;
import com.college.collegeErp.faculty.enums.FacultyStatus;
import com.college.collegeErp.user.entity.User;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "faculty",
        indexes = {
                @Index(name = "idx_faculty_employee_code", columnList = "employee_code"),
                @Index(name = "idx_faculty_department", columnList = "department_id"),
                @Index(name = "idx_faculty_deleted", columnList = "is_deleted")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Faculty {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "faculty_id")
    private Long facultyId;

    @Column(
            name = "employee_code",
            nullable = false,
            unique = true,
            length = 30
    )
    private String employeeCode;

    @Column(nullable = false, length = 100)
    private String qualification;

    @Column(length = 150)
    private String specialization;

    @Column(nullable = false)
    private Integer experience;

    @Column(name = "joining_date", nullable = false)
    private LocalDate joiningDate;

    @Column(nullable = false, length = 100)
    private String designation;

    @Column(length = 500)
    private String address;

    @Enumerated(EnumType.STRING)
    @Column(name = "faculty_status", nullable = false, length = 20)
    private FacultyStatus status;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id", nullable = false)
    private Department department;

    @Builder.Default
    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();

        if (isDeleted == null) {
            isDeleted = false;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}