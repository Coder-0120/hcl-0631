package com.college.collegeErp.course.service;

import com.college.collegeErp.course.dto.*;
import com.college.collegeErp.course.entity.Course;
import com.college.collegeErp.course.repository.CourseRepository;
import com.college.collegeErp.department.entity.Department;
import com.college.collegeErp.department.service.DepartmentService;
import com.college.collegeErp.semester.entity.Semester;
import com.college.collegeErp.semester.repository.SemesterRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class CourseService {

    private final CourseRepository courseRepository;
    private final DepartmentService departmentService;
    private final SemesterRepository semesterRepository;

    // CREATE COURSE
    public CourseResponse createCourse(CourseRequest request) {

        String code = normalizeCode(request.courseCode());

        if (courseRepository.existsByCourseCodeIgnoreCaseAndIsDeletedFalse(code)) {
            throw new IllegalArgumentException("Course code already exists");
        }

        Department department = getValidDepartment(request.departmentId());

        Course course = Course.builder()
                .courseName(request.courseName().trim())
                .courseCode(code)
                .description(request.description())
                .degreeLevel(request.degreeLevel().trim().toUpperCase())
                .durationYears(request.durationYears())
                .totalSemesters(request.totalSemesters())
                .department(department)
                .isActive(true)
                .isDeleted(false)
                .build();

        Course savedCourse = courseRepository.saveAndFlush(course);

        // Create the course's semester structure automatically during setup.
        for (int number = 1; number <= savedCourse.getTotalSemesters(); number++) {
            semesterRepository.save(Semester.builder()
                    .semesterNumber(number)
                    .semesterName("Semester " + number)
                    .description("Auto-created academic semester for " + savedCourse.getCourseName())
                    .course(savedCourse)
                    .isActive(true)
                    .isDeleted(false)
                    .build());
        }
        return mapToResponse(savedCourse);
    }

    // UPDATE COURSE
    public CourseResponse updateCourse(
            Long courseId,
            CourseUpdateRequest request
    ) {

        Course course = getActiveCourse(courseId);

        String code = normalizeCode(request.courseCode());

        if (courseRepository.existsByCourseCodeIgnoreCaseAndIsDeletedFalseAndCourseIdNot(
                code, courseId
        )) {
            throw new IllegalArgumentException("Course code already exists");
        }

        Department department = getValidDepartment(request.departmentId());

        if (request.totalSemesters() < course.getTotalSemesters()) {
            boolean hasHigherSemester = semesterRepository.findAll().stream()
                    .anyMatch(semester -> !Boolean.TRUE.equals(semester.getIsDeleted())
                            && semester.getCourse().getCourseId().equals(courseId)
                            && semester.getSemesterNumber() > request.totalSemesters());
            if (hasHigherSemester) {
                throw new IllegalArgumentException(
                        "Total semesters cannot be reduced while higher-numbered semesters exist. Deactivate or remove those semesters first.");
            }
        }

        int previousTotalSemesters = course.getTotalSemesters();
        course.setCourseName(request.courseName().trim());
        course.setCourseCode(code);
        course.setDescription(request.description());
        course.setDegreeLevel(request.degreeLevel().trim().toUpperCase());
        course.setDurationYears(request.durationYears());
        course.setTotalSemesters(request.totalSemesters());
        course.setIsActive(request.isActive());
        course.setDepartment(department);

        course.setUpdatedAt(LocalDateTime.now());

        Course updatedCourse = courseRepository.saveAndFlush(course);
        if (request.totalSemesters() > previousTotalSemesters) {
            for (int number = previousTotalSemesters + 1; number <= request.totalSemesters(); number++) {
                semesterRepository.save(Semester.builder()
                        .semesterNumber(number)
                        .semesterName("Semester " + number)
                        .description("Auto-created academic semester for " + updatedCourse.getCourseName())
                        .course(updatedCourse)
                        .isActive(true)
                        .isDeleted(false)
                        .build());
            }
        }

        return mapToResponse(updatedCourse);
    }

    // GET COURSE BY ID
    @Transactional(readOnly = true)
    public CourseResponse getCourseById(Long courseId) {

        Course course = getActiveCourse(courseId);

        return mapToResponse(course);
    }

    // GET ALL COURSES WITH SEARCH, FILTER AND PAGINATION
    @Transactional(readOnly = true)
    public Page<CourseResponse> getCourses(
            String keyword,
            Boolean active,
            Long departmentId,
            Pageable pageable
    ) {

        String searchKeyword =
                (keyword == null || keyword.isBlank())
                        ? null
                        : keyword.trim();

        return courseRepository.searchCourses(
                searchKeyword,
                active,
                departmentId,
                pageable
        ).map(this::mapToResponse);
    }

    // SOFT DELETE COURSE
    public void deleteCourse(Long courseId) {

        Course course = getActiveCourse(courseId);

        course.setIsDeleted(true);

        courseRepository.save(course);
    }

    // RESTORE COURSE
    public CourseResponse restoreCourse(Long courseId) {

        Course course = courseRepository.findById(courseId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Course not found")
                );

        if (!Boolean.TRUE.equals(course.getIsDeleted())) {
            throw new IllegalArgumentException("Course is not deleted");
        }

        if (courseRepository.existsByCourseCodeIgnoreCaseAndIsDeletedFalse(
                course.getCourseCode()
        )) {
            throw new IllegalArgumentException(
                    "Another active course already uses this code"
            );
        }

        // A course cannot be restored if its department was deleted.
        Department department = departmentService.getActiveDepartment(
                course.getDepartment().getDepartmentId()
        );

        course.setDepartment(department);
        course.setIsDeleted(false);

        return mapToResponse(courseRepository.saveAndFlush(course));
    }

    // GET ACTIVE COURSE
    @Transactional(readOnly = true)
    public Course getActiveCourse(Long courseId) {

        return courseRepository.findByCourseIdAndIsDeletedFalse(courseId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Course not found")
                );
    }

    // VALIDATE DEPARTMENT
    private Department getValidDepartment(Long departmentId) {

        Department department =
                departmentService.getActiveDepartment(departmentId);

        if (!Boolean.TRUE.equals(department.getIsActive())) {
            throw new IllegalArgumentException(
                    "Cannot assign an inactive department to a course"
            );
        }

        return department;
    }

    // MAP ENTITY TO RESPONSE DTO
    private CourseResponse mapToResponse(Course course) {

        Department department = course.getDepartment();

        return new CourseResponse(
                course.getCourseId(),
                course.getCourseName(),
                course.getCourseCode(),
                course.getDescription(),
                course.getDegreeLevel(),
                course.getDurationYears(),
                course.getTotalSemesters(),
                course.getIsActive(),
                department.getDepartmentId(),
                department.getDepartmentName(),
                department.getDepartmentCode(),
                course.getCreatedAt(),
                course.getUpdatedAt()
        );
    }

    // NORMALIZE COURSE CODE
    private String normalizeCode(String code) {
        return code.trim().toUpperCase();
    }
}