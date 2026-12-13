package com.college.collegeErp.attendance.dto;

import com.college.collegeErp.attendance.enums.AttendanceStatus;
import java.time.LocalDate;

public class AttendanceResponse {

    private Long attendanceId;
    private Long studentId;
    private String studentName;
    private String enrollmentNumber;
    private Long assignmentId;
    private String subjectName;
    private String facultyName;
    private LocalDate attendanceDate;
    private AttendanceStatus status;
    private String remarks;

    public AttendanceResponse(
            Long attendanceId,
            Long studentId,
            String studentName,
            String enrollmentNumber,
            Long assignmentId,
            String subjectName,
            String facultyName,
            LocalDate attendanceDate,
            AttendanceStatus status,
            String remarks) {

        this.attendanceId = attendanceId;
        this.studentId = studentId;
        this.studentName = studentName;
        this.enrollmentNumber = enrollmentNumber;
        this.assignmentId = assignmentId;
        this.subjectName = subjectName;
        this.facultyName = facultyName;
        this.attendanceDate = attendanceDate;
        this.status = status;
        this.remarks = remarks;
    }

    public Long getAttendanceId() { return attendanceId; }
    public Long getStudentId() { return studentId; }
    public String getStudentName() { return studentName; }
    public String getEnrollmentNumber() { return enrollmentNumber; }
    public Long getAssignmentId() { return assignmentId; }
    public String getSubjectName() { return subjectName; }
    public String getFacultyName() { return facultyName; }
    public LocalDate getAttendanceDate() { return attendanceDate; }
    public AttendanceStatus getStatus() { return status; }
    public String getRemarks() { return remarks; }
}