package com.college.collegeErp.attendance.dto;

import com.college.collegeErp.attendance.enums.AttendanceStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.List;

public record BulkAttendanceRequest(
        @NotNull Long assignmentId,
        @NotNull LocalDate attendanceDate,
        @NotEmpty List<@Valid StudentAttendance> records
) {
    public record StudentAttendance(@NotNull Long studentId, @NotNull AttendanceStatus status, String remarks) {}
}
