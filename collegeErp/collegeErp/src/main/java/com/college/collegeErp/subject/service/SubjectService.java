package com.college.collegeErp.subject.service;

import com.college.collegeErp.course.entity.Course;
import com.college.collegeErp.course.service.CourseService;
import com.college.collegeErp.semester.entity.Semester;
import com.college.collegeErp.semester.service.SemesterService;

import com.college.collegeErp.subject.dto.*;
import com.college.collegeErp.subject.entity.Subject;
import com.college.collegeErp.subject.enums.SubjectType;
import com.college.collegeErp.subject.repository.SubjectRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final CourseService courseService;
    private final SemesterService semesterService;

    // CREATE SUBJECT
    public SubjectResponse createSubject(SubjectRequest request) {

        Course course = getValidCourse(request.courseId());

        Semester semester = getValidSemester(
                request.semesterId(),
                course.getCourseId()
        );

        String code = normalizeCode(request.subjectCode());

        if (subjectRepository
                .existsByCourseCourseIdAndSubjectCodeIgnoreCaseAndIsDeletedFalse(
                        course.getCourseId(),
                        code
                )) {
            throw new IllegalArgumentException(
                    "Subject code already exists in this course"
            );
        }

        Subject subject = Subject.builder()
                .subjectName(request.subjectName().trim())
                .subjectCode(code)
                .description(request.description())
                .credits(request.credits())
                .subjectType(request.subjectType())
                .course(course)
                .semester(semester)
                .isActive(true)
                .isDeleted(false)
                .build();

        return mapToResponse(subjectRepository.save(subject));
    }

    // UPDATE SUBJECT
    public SubjectResponse updateSubject(
            Long subjectId,
            SubjectUpdateRequest request
    ) {

        Subject subject = getActiveSubject(subjectId);

        Course course = getValidCourse(request.courseId());

        Semester semester = getValidSemester(
                request.semesterId(),
                course.getCourseId()
        );

        String code = normalizeCode(request.subjectCode());

        if (subjectRepository
                .existsByCourseCourseIdAndSubjectCodeIgnoreCaseAndIsDeletedFalseAndSubjectIdNot(
                        course.getCourseId(),
                        code,
                        subjectId
                )) {
            throw new IllegalArgumentException(
                    "Subject code already exists in this course"
            );
        }

        subject.setSubjectName(request.subjectName().trim());
        subject.setSubjectCode(code);
        subject.setDescription(request.description());
        subject.setCredits(request.credits());
        subject.setSubjectType(request.subjectType());
        subject.setIsActive(request.isActive());
        subject.setCourse(course);
        subject.setSemester(semester);
        subject.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(subjectRepository.saveAndFlush(subject));
    }

    // GET SUBJECT BY ID
    @Transactional(readOnly = true)
    public SubjectResponse getSubjectById(Long subjectId) {

        return mapToResponse(getActiveSubject(subjectId));
    }

    // GET ALL SUBJECTS
    @Transactional(readOnly = true)
    public Page<SubjectResponse> getSubjects(
            String keyword,
            Boolean active,
            Long departmentId,
            Long courseId,
            Long semesterId,
            SubjectType subjectType,
            Pageable pageable
    ) {

        String searchKeyword =
                (keyword == null || keyword.isBlank())
                        ? null
                        : keyword.trim();

        return subjectRepository.searchSubjects(
                searchKeyword,
                active,
                departmentId,
                courseId,
                semesterId,
                subjectType,
                pageable
        ).map(this::mapToResponse);
    }

    // SOFT DELETE
    public void deleteSubject(Long subjectId) {

        Subject subject = getActiveSubject(subjectId);

        subject.setIsDeleted(true);

        subjectRepository.save(subject);
    }

    // RESTORE SUBJECT
    public SubjectResponse restoreSubject(Long subjectId) {

        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Subject not found")
                );

        if (!Boolean.TRUE.equals(subject.getIsDeleted())) {
            throw new IllegalArgumentException("Subject is not deleted");
        }

        Course course = getValidCourse(subject.getCourse().getCourseId());

        Semester semester = getValidSemester(
                subject.getSemester().getSemesterId(),
                course.getCourseId()
        );

        if (subjectRepository
                .existsByCourseCourseIdAndSubjectCodeIgnoreCaseAndIsDeletedFalse(
                        course.getCourseId(),
                        subject.getSubjectCode()
                )) {
            throw new IllegalArgumentException(
                    "Another active subject already uses this code in the course"
            );
        }

        subject.setCourse(course);
        subject.setSemester(semester);
        subject.setIsDeleted(false);

        return mapToResponse(subjectRepository.saveAndFlush(subject));
    }

    // GET ACTIVE SUBJECT
    @Transactional(readOnly = true)
    public Subject getActiveSubject(Long subjectId) {

        return subjectRepository
                .findBySubjectIdAndIsDeletedFalse(subjectId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Subject not found")
                );
    }

    // VALIDATE COURSE
    private Course getValidCourse(Long courseId) {

        Course course = courseService.getActiveCourse(courseId);

        if (!Boolean.TRUE.equals(course.getIsActive())) {
            throw new IllegalArgumentException(
                    "Cannot assign subject to an inactive course"
            );
        }

        return course;
    }

    // VALIDATE SEMESTER AND COURSE RELATIONSHIP
    private Semester getValidSemester(
            Long semesterId,
            Long courseId
    ) {

        Semester semester = semesterService.getActiveSemester(semesterId);

        if (!Boolean.TRUE.equals(semester.getIsActive())) {
            throw new IllegalArgumentException(
                    "Cannot assign subject to an inactive semester"
            );
        }

        if (!semester.getCourse().getCourseId().equals(courseId)) {
            throw new IllegalArgumentException(
                    "Selected semester does not belong to the selected course"
            );
        }

        return semester;
    }

    // MAP ENTITY TO RESPONSE
    private SubjectResponse mapToResponse(Subject subject) {

        Course course = subject.getCourse();
        Semester semester = subject.getSemester();

        return new SubjectResponse(
                subject.getSubjectId(),
                subject.getSubjectName(),
                subject.getSubjectCode(),
                subject.getDescription(),
                subject.getCredits(),
                subject.getSubjectType(),
                subject.getIsActive(),
                course.getCourseId(),
                course.getCourseName(),
                course.getDepartment().getDepartmentId(),
                semester.getSemesterId(),
                semester.getSemesterNumber(),
                semester.getSemesterName(),
                subject.getCreatedAt(),
                subject.getUpdatedAt()
        );
    }

    private String normalizeCode(String code) {
        return code.trim().toUpperCase();
    }
}