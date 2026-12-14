package com.college.collegeErp.notice.dto;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
public record NoticeRequest(@NotBlank @Size(max=180) String title,@NotBlank String content,LocalDate publishDate,LocalDate expiryDate,Boolean published) {}
