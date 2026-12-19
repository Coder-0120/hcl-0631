package com.college.collegeErp.student.service;

import com.college.collegeErp.course.entity.Course;
import com.college.collegeErp.course.repository.CourseRepository;
import com.college.collegeErp.semester.repository.SemesterRepository;
import com.college.collegeErp.enrollment.repository.EnrollmentRepository;
import com.college.collegeErp.enrollment.entity.Enrollment;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;
import com.college.collegeErp.student.dto.*;
import com.college.collegeErp.student.entity.Student;
import com.college.collegeErp.student.enums.StudentStatus;
import com.college.collegeErp.student.repository.StudentRepository;
import com.college.collegeErp.user.entity.User;
import com.college.collegeErp.user.enums.Role;
import com.college.collegeErp.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final SemesterRepository semesterRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentCreateResponse createStudent(StudentRequest request) {

        if (userRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email already exists"
            );
        }

        Course course = getActiveCourse(request.courseId());

        String temporaryPassword = UUID.randomUUID()
                .toString().replace("-", "").substring(0, 12);

        User user = User.builder()
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .phone(request.phone())
                .password(passwordEncoder.encode(temporaryPassword))
                .role(Role.STUDENT)
                .enabled(true)
                .mustChangePassword(true)
                .build();

        user = userRepository.save(user);

        Student student = Student.builder()
                .enrollmentNumber(generateEnrollmentNumber())
                .dateOfBirth(request.dateOfBirth())
                .gender(request.gender())
                .admissionDate(request.admissionDate())
                .guardianName(request.guardianName())
                .guardianPhone(request.guardianPhone())
                .guardianEmail(request.guardianEmail())
                .guardianRelation(request.guardianRelation())
                .status(StudentStatus.ACTIVE)
                .user(user)
                .course(course)
                .section(request.section() == null || request.section().isBlank() ? "A" : request.section().trim().toUpperCase())
                .isDeleted(false)
                .build();

        student = studentRepository.saveAndFlush(student);

        final Student admittedStudent = student;

        // Admission workflow: automatically place the student in semester 1 when it exists.
        var selectedSemester = semesterRepository.findAll().stream()
                .filter(sem -> !Boolean.TRUE.equals(sem.getIsDeleted())
                        && Boolean.TRUE.equals(sem.getIsActive())
                        && sem.getCourse().getCourseId().equals(course.getCourseId())
                        && (request.semesterId() != null
                            ? sem.getSemesterId().equals(request.semesterId())
                            : sem.getSemesterNumber() == 1))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        request.semesterId() == null
                                ? "Semester 1 is not configured for this course"
                                : "Selected semester does not belong to the selected course"));

        int startYear = request.admissionDate().getYear();
        String academicYear = startYear + "-" + (startYear + 1);
        enrollmentRepository.save(Enrollment.builder()
                .student(admittedStudent).semester(selectedSemester).academicYear(academicYear)
                .enrollmentDate(request.admissionDate()).status(EnrollmentStatus.ACTIVE)
                .isDeleted(false).build());

        return new StudentCreateResponse(
                mapToResponse(student),
                temporaryPassword,
                "Student created successfully. Share the temporary password securely."
        );
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudents() {
        return studentRepository.findAllByIsDeletedFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse getMyProfile(String email) {
        Student student = studentRepository.findByUserEmail(email)
                .filter(s -> !Boolean.TRUE.equals(s.getIsDeleted()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student profile not found"));
        return mapToResponse(student);
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudent(Long studentId) {
        return mapToResponse(getActiveStudent(studentId));
    }

    public StudentResponse updateStudent(
            Long studentId, StudentUpdateRequest request) {

        Student student = getActiveStudent(studentId);
        Course course = getActiveCourse(request.courseId());

        User user = student.getUser();

        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setPhone(request.phone());

        student.setDateOfBirth(request.dateOfBirth());
        student.setGender(request.gender());
        student.setGuardianName(request.guardianName());
        student.setGuardianPhone(request.guardianPhone());
        student.setGuardianEmail(request.guardianEmail());
        student.setGuardianRelation(request.guardianRelation());
        student.setStatus(request.status());
        student.setCourse(course);
        student.setSection(request.section() == null || request.section().isBlank() ? "A" : request.section().trim().toUpperCase());
        student.setUpdatedAt(LocalDateTime.now());

        user.setEnabled(request.status() == StudentStatus.ACTIVE);

        userRepository.save(user);

        return mapToResponse(studentRepository.saveAndFlush(student));
    }

    public void deleteStudent(Long studentId) {
        Student student = getActiveStudent(studentId);

        student.setIsDeleted(true);
        student.setUpdatedAt(LocalDateTime.now());

        student.getUser().setEnabled(false);

        userRepository.save(student.getUser());
        studentRepository.save(student);
    }

    public StudentResponse restoreStudent(Long studentId) {

        Student student = studentRepository
                .findByStudentIdAndIsDeletedTrue(studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Deleted student not found"
                ));

        getActiveCourse(student.getCourse().getCourseId());

        student.setIsDeleted(false);
        student.setUpdatedAt(LocalDateTime.now());

        student.getUser().setEnabled(
                student.getStatus() == StudentStatus.ACTIVE
        );

        userRepository.save(student.getUser());

        return mapToResponse(studentRepository.saveAndFlush(student));
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsByCourse(Long courseId) {
        getActiveCourse(courseId);

        return studentRepository
                .findAllByCourseCourseIdAndIsDeletedFalse(courseId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getStudentsByStatus(StudentStatus status) {
        return studentRepository.findAllByStatusAndIsDeletedFalse(status)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Student getActiveStudent(Long studentId) {
        return studentRepository.findByStudentIdAndIsDeletedFalse(studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student not found"
                ));
    }

    private Course getActiveCourse(Long courseId) {

        Course course = courseRepository
                .findByCourseIdAndIsDeletedFalse(courseId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Course not found"
                ));

        if (!Boolean.TRUE.equals(course.getIsActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Course is inactive"
            );
        }

        return course;
    }

    private String generateEnrollmentNumber() {

        String enrollmentNumber;

        do {
            enrollmentNumber = "STU-" +
                    UUID.randomUUID().toString()
                            .substring(0, 8).toUpperCase();
        } while (studentRepository.existsByEnrollmentNumber(enrollmentNumber));

        return enrollmentNumber;
    }

    private StudentResponse mapToResponse(Student student) {

        User user = student.getUser();
        Course course = student.getCourse();

        return new StudentResponse(
                student.getStudentId(),
                student.getEnrollmentNumber(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                student.getDateOfBirth(),
                student.getGender(),
                student.getAdmissionDate(),
                student.getGuardianName(),
                student.getGuardianPhone(),
                student.getGuardianEmail(),
                student.getGuardianRelation(),
                student.getStatus(),
                course.getCourseId(),
                course.getCourseName(),
                student.getSection(),
                student.getCreatedAt(),
                student.getUpdatedAt()
        );
    }
}