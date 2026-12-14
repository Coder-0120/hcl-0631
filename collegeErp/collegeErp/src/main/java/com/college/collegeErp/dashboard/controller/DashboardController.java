package com.college.collegeErp.dashboard.controller;
import com.college.collegeErp.dashboard.dto.DashboardSummary;
import com.college.collegeErp.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/v1/dashboard") @RequiredArgsConstructor
public class DashboardController {
 private final DashboardService service;
 @GetMapping("/summary") @PreAuthorize("hasRole('ADMIN')") public DashboardSummary summary(){return service.summary();}
}
