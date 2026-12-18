package com.college.collegeErp.attendance.controller;

import com.college.collegeErp.attendance.dto.AttendanceRequest;
import com.college.collegeErp.attendance.dto.AttendanceResponse;
import com.college.collegeErp.attendance.dto.BulkAttendanceRequest;
import com.college.collegeErp.attendance.dto.AttendanceRosterRow;
import com.college.collegeErp.attendance.service.AttendanceService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    // Mark attendance - Admin or assigned Faculty
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @SecurityRequirement(name = "bearerAuth")
    public AttendanceResponse markAttendance(
            @Valid @RequestBody AttendanceRequest request,
            Authentication authentication) {

        return attendanceService.markAttendance(request, authentication);
    }

    @GetMapping("/assignment/{assignmentId}/roster")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @SecurityRequirement(name = "bearerAuth")
    public List<AttendanceRosterRow> getRoster(@PathVariable Long assignmentId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Authentication authentication) {
        return attendanceService.getRoster(assignmentId, date, authentication);
    }

    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @SecurityRequirement(name = "bearerAuth")
    public List<AttendanceResponse> markBulk(@Valid @RequestBody BulkAttendanceRequest request, Authentication authentication) {
        return attendanceService.markBulkAttendance(request, authentication);
    }

    // View all attendance - Admin only
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<AttendanceResponse> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    // View attendance of a particular student - Admin only
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasRole('ADMIN')")
    public List<AttendanceResponse> getStudentAttendance(
            @PathVariable Long studentId) {

        return attendanceService.getStudentAttendance(studentId);
    }

    // View logged-in student's attendance
    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public List<AttendanceResponse> getMyAttendance(
            Authentication authentication) {

        return attendanceService.getMyAttendance(authentication.getName());
    }

    // Faculty/Admin view attendance for an assignment
    @GetMapping("/assignment/{assignmentId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    public List<AttendanceResponse> getAssignmentAttendance(
            @PathVariable Long assignmentId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Authentication authentication) {

        return attendanceService.getAssignmentAttendance(
                assignmentId, date, authentication);
    }
}