package com.college.collegeErp.examination.entity;

import com.college.collegeErp.semester.entity.Semester;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity @Table(name="exam_sessions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ExamSession {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long sessionId;
 @Column(nullable=false,length=120) private String sessionName;
 @Column(nullable=false,length=30) private String academicYear;
 @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="semester_id",nullable=false) private Semester semester;
 @Column(nullable=false,length=20) @Builder.Default private String status="DRAFT";
 @Column(nullable=false,updatable=false) private LocalDateTime createdAt;
 @PrePersist void create(){createdAt=LocalDateTime.now();}
}
