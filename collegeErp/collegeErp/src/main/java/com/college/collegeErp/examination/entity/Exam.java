package com.college.collegeErp.examination.entity;

import com.college.collegeErp.examination.enums.ExamStatus;
import com.college.collegeErp.examination.enums.ExamType;
import com.college.collegeErp.facultySubject.entity.FacultySubjectAssignment;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "exams", indexes = @Index(name = "idx_exam_assignment", columnList = "assignment_id"))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Exam {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long examId;

    @Column(nullable = false, length = 120)
    private String examName;

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 25)
    private ExamType examType;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "assignment_id", nullable = false)
    private FacultySubjectAssignment assignment;

    @Column(nullable = false) private LocalDate examDate;
    @Column(nullable = false) private Double maxMarks;
    @Column(nullable = false) private Double passMarks;

    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "session_id") private ExamSession session;
    @Column(nullable = false, length = 20) @Builder.Default private String submissionStatus = "NOT_SUBMITTED";

    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    @Builder.Default private ExamStatus status = ExamStatus.SCHEDULED;

    @Column(nullable = false, updatable = false) private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist void onCreate() { createdAt = LocalDateTime.now(); if (status == null) status = ExamStatus.SCHEDULED; }
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
