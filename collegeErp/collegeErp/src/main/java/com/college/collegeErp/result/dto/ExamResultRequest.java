package com.college.collegeErp.result.dto;
import jakarta.validation.constraints.*;
public record ExamResultRequest(
    @NotNull
    @Positive
    Long studentId,
    @NotNull
    @PositiveOrZero
    Double obtainedMarks,
    @Size(max=500)
    String remarks
) {}
