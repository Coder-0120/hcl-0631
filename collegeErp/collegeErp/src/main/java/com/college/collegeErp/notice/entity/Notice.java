package com.college.collegeErp.notice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name="notices")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notice {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long noticeId;
 @Column(nullable=false,length=180) private String title;
 @Column(nullable=false,columnDefinition="TEXT") private String content;
 @Column(nullable=false) private LocalDate publishDate;
 private LocalDate expiryDate;
 @Builder.Default @Column(nullable=false) private Boolean published=true;
 @Column(nullable=false) private String createdBy;
 private LocalDateTime createdAt;
 private LocalDateTime updatedAt;
 @PrePersist void onCreate(){createdAt=LocalDateTime.now();updatedAt=createdAt;if(published==null)published=true;if(publishDate==null)publishDate=LocalDate.now();}
 @PreUpdate void onUpdate(){updatedAt=LocalDateTime.now();}
}
