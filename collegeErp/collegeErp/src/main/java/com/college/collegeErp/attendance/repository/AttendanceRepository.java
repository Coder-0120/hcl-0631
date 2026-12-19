package com.college.collegeErp.attendance.repository;

import com.college.collegeErp.attendance.entity.Attendance;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    boolean existsByStudentStudentIdAndAssignmentAssignmentIdAndAttendanceDate(
            Long studentId, Long assignmentId, LocalDate attendanceDate);

    Optional<Attendance> findByAttendanceId(Long attendanceId);

    Optional<Attendance> findByStudentStudentIdAndAssignmentAssignmentIdAndAttendanceDate(
            Long studentId, Long assignmentId, LocalDate attendanceDate);

    List<Attendance> findAllByOrderByAttendanceDateDesc();

    List<Attendance> findByStudentStudentIdOrderByAttendanceDateDesc(Long studentId);

    List<Attendance> findByAssignmentAssignmentIdAndAttendanceDate(
            Long assignmentId, LocalDate attendanceDate);

    List<Attendance> findByAssignmentAssignmentIdOrderByAttendanceDateDesc(
            Long assignmentId);

    List<Attendance> findByStudentStudentIdAndAssignmentAssignmentId(
            Long studentId, Long assignmentId);
}