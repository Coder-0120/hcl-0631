package com.college.collegeErp.result.controller;
import com.college.collegeErp.examination.service.ExaminationService;
import com.college.collegeErp.result.dto.ExamResultResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/v1/results")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class StudentResultController {
    private final ExaminationService service;
    @GetMapping("/me") @PreAuthorize("hasRole('STUDENT')")
    public List<ExamResultResponse> myResults() { return service.myResults(); }
}
