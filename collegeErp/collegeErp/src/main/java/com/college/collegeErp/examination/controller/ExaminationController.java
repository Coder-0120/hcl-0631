package com.college.collegeErp.examination.controller;

import com.college.collegeErp.examination.dto.*;
import com.college.collegeErp.examination.enums.ExamStatus;
import com.college.collegeErp.examination.service.ExaminationService;
import com.college.collegeErp.result.dto.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/v1/exams") @RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class ExaminationController {
    private final ExaminationService service;
    @PostMapping @PreAuthorize("hasRole('ADMIN')")
    public ExamResponse create(@Valid @RequestBody ExamRequest request) { return service.createExam(request); }

    @GetMapping @PreAuthorize("hasAnyRole('ADMIN','FACULTY','STUDENT')")
    public List<ExamResponse> all() { return service.getExams(); }

    @GetMapping("/{examId}") @PreAuthorize("hasAnyRole('ADMIN','FACULTY','STUDENT')")
    public ExamResponse one(@PathVariable Long examId) { return service.getExamById(examId); }

    @PatchMapping("/{examId}/status") @PreAuthorize("hasRole('ADMIN')")
    public ExamResponse status(@PathVariable Long examId, @RequestParam ExamStatus status) { return service.updateStatus(examId,status); }

    @PostMapping("/{examId}/results") @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public ExamResultResponse saveResult(@PathVariable Long examId,@Valid @RequestBody ExamResultRequest request) { return service.saveResult(examId,request); }

    @GetMapping("/{examId}/results") @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public List<ExamResultResponse> results(@PathVariable Long examId) { return service.getExamResults(examId); }
}
