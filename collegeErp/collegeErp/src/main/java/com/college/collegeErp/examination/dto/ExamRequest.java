package com.college.collegeErp.examination.dto;

import com.college.collegeErp.examination.enums.ExamType;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record ExamRequest(
    @NotBlank @Size(max=120) String examName,
    @NotNull ExamType examType,
    @NotNull @Positive Long assignmentId,
    @NotNull @FutureOrPresent LocalDate examDate,
    @NotNull @Positive Double maxMarks,
    @NotNull @PositiveOrZero Double passMarks
) {}
