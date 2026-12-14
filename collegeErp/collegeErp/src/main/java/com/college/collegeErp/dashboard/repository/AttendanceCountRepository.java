package com.college.collegeErp.dashboard.repository;
import com.college.collegeErp.attendance.entity.Attendance;
import com.college.collegeErp.attendance.enums.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
public interface AttendanceCountRepository extends JpaRepository<Attendance,Long> {
 long countByStatus(AttendanceStatus status);
}
