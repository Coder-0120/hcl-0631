package com.college.collegeErp.attendance.dto;

import com.college.collegeErp.attendance.enums.AttendanceStatus;

public record AttendanceRosterRow(Long studentId, String enrollmentNumber, String studentName, AttendanceStatus status, String remarks) {}
