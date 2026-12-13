package com.college.collegeErp.student.repository;

import com.college.collegeErp.student.entity.Student;
import com.college.collegeErp.student.enums.StudentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByStudentIdAndIsDeletedFalse(Long studentId);

    Optional<Student> findByStudentIdAndIsDeletedTrue(Long studentId);

    boolean existsByEnrollmentNumber(String enrollmentNumber);

    boolean existsByUserUserId(Long userId);

    List<Student> findAllByIsDeletedFalse();

    List<Student> findAllByStatusAndIsDeletedFalse(StudentStatus status);

    List<Student> findAllByCourseCourseIdAndIsDeletedFalse(Long courseId);

    List<Student> findAllByCourseCourseIdAndStatusAndIsDeletedFalse(
            Long courseId, StudentStatus status
    );
    Optional<Student> findByUserEmail(String email);
}