package com.college.collegeErp.examination.dto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;
public record ExamSessionRequest(@NotBlank @Size(max=120) String sessionName,@NotBlank String academicYear,@NotNull @Positive Long semesterId,@NotEmpty List<@Valid SubjectExam> exams){
 public record SubjectExam(@NotNull @Positive Long assignmentId,@NotBlank String examName,@NotNull @FutureOrPresent java.time.LocalDate examDate,@NotNull @Positive Double maxMarks,@NotNull @PositiveOrZero Double passMarks){}
}
