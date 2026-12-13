package com.college.collegeErp.result.entity;

import com.college.collegeErp.enrollment.entity.Enrollment;
import com.college.collegeErp.examination.entity.Exam;
import com.college.collegeErp.student.entity.Student;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "exam_results", uniqueConstraints = @UniqueConstraint(name = "uk_exam_student_result", columnNames = {"exam_id", "student_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ExamResult {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long resultId;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "exam_id", nullable = false)
    private Exam exam;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "student_id", nullable = false)
    private Student student;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "enrollment_id", nullable = false)
    private Enrollment enrollment;
    @Column(nullable = false) private Double obtainedMarks;
    @Column(nullable = false, length = 5) private String grade;
    @Column(nullable = false) private Boolean passed;
    @Column(length = 500) private String remarks;
    @Column(nullable = false, updatable = false) private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    @PrePersist void onCreate() { createdAt = LocalDateTime.now(); }
    @PreUpdate void onUpdate() { updatedAt = LocalDateTime.now(); }
}
