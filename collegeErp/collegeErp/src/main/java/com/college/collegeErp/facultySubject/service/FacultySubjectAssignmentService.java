package com.college.collegeErp.facultySubject.service;

import com.college.collegeErp.faculty.entity.Faculty;
import com.college.collegeErp.faculty.enums.FacultyStatus;
import com.college.collegeErp.faculty.service.FacultyService;
import com.college.collegeErp.faculty.repository.FacultyRepository;

import com.college.collegeErp.subject.entity.Subject;
import com.college.collegeErp.subject.service.SubjectService;

import com.college.collegeErp.facultySubject.dto.*;
import com.college.collegeErp.facultySubject.entity.FacultySubjectAssignment;
import com.college.collegeErp.facultySubject.repository.FacultySubjectAssignmentRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class FacultySubjectAssignmentService {

    private final FacultySubjectAssignmentRepository repository;
    private final FacultyService facultyService;
    private final FacultyRepository facultyRepository;
    private final SubjectService subjectService;

    // CREATE
    public AssignmentResponse createAssignment(AssignmentRequest request) {

        Faculty faculty = getValidFaculty(request.facultyId());
        Subject subject = getValidSubject(request.subjectId());

        validateDepartment(faculty, subject);

        validateDuplicate(
                faculty.getFacultyId(),
                subject.getSubjectId(),
                request.academicYear(),
                request.section(),
                null
        );

        FacultySubjectAssignment assignment =
                FacultySubjectAssignment.builder()
                        .faculty(faculty)
                        .subject(subject)
                        .academicYear(request.academicYear())
                        .section(normalizeSection(request.section()))
                        .assignedDate(request.assignedDate())
                        .isActive(true)
                        .isDeleted(false)
                        .build();

        return mapToResponse(repository.saveAndFlush(assignment));
    }

    // GET ALL
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getAllAssignments() {

        return repository.findAllByIsDeletedFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    @Transactional(readOnly = true)
    public AssignmentResponse getAssignment(Long id) {

        return mapToResponse(getActiveAssignment(id));
    }

    // GET ASSIGNMENTS FOR THE SIGNED-IN FACULTY MEMBER
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getMyAssignments(String email) {
        Faculty faculty = facultyRepository.findByUserEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Faculty profile not found"));
        return repository.findAllByFacultyFacultyIdAndIsDeletedFalse(faculty.getFacultyId())
                .stream().filter(a -> Boolean.TRUE.equals(a.getIsActive()))
                .map(this::mapToResponse).toList();
    }

    // GET BY FACULTY
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getByFaculty(Long facultyId) {

        facultyService.getActiveFaculty(facultyId);

        return repository
                .findAllByFacultyFacultyIdAndIsDeletedFalse(facultyId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY SUBJECT
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getBySubject(Long subjectId) {

        subjectService.getActiveSubject(subjectId);

        return repository
                .findAllBySubjectSubjectIdAndIsDeletedFalse(subjectId)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ACADEMIC YEAR
    @Transactional(readOnly = true)
    public List<AssignmentResponse> getByAcademicYear(String year) {

        return repository.findAllByAcademicYearAndIsDeletedFalse(year)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // UPDATE
    public AssignmentResponse updateAssignment(
            Long id,
            AssignmentUpdateRequest request) {

        FacultySubjectAssignment assignment = getActiveAssignment(id);

        Faculty faculty = getValidFaculty(request.facultyId());
        Subject subject = getValidSubject(request.subjectId());

        validateDepartment(faculty, subject);

        validateDuplicate(
                faculty.getFacultyId(),
                subject.getSubjectId(),
                request.academicYear(),
                request.section(),
                id
        );

        assignment.setFaculty(faculty);
        assignment.setSubject(subject);
        assignment.setAcademicYear(request.academicYear());
        assignment.setSection(normalizeSection(request.section()));
        assignment.setAssignedDate(request.assignedDate());
        assignment.setIsActive(request.isActive());
        assignment.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(repository.saveAndFlush(assignment));
    }

    // SOFT DELETE
    public void deleteAssignment(Long id) {

        FacultySubjectAssignment assignment = getActiveAssignment(id);

        assignment.setIsDeleted(true);
        assignment.setUpdatedAt(LocalDateTime.now());

        repository.save(assignment);
    }

    // RESTORE
    public AssignmentResponse restoreAssignment(Long id) {

        FacultySubjectAssignment assignment = repository
                .findByAssignmentIdAndIsDeletedTrue(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Deleted assignment not found"
                        )
                );

        Faculty faculty = getValidFaculty(
                assignment.getFaculty().getFacultyId()
        );

        Subject subject = getValidSubject(
                assignment.getSubject().getSubjectId()
        );

        validateDepartment(faculty, subject);

        validateDuplicate(
                faculty.getFacultyId(),
                subject.getSubjectId(),
                assignment.getAcademicYear(),
                assignment.getSection(),
                null
        );

        assignment.setIsDeleted(false);
        assignment.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(repository.saveAndFlush(assignment));
    }

    // HELPERS
    private FacultySubjectAssignment getActiveAssignment(Long id) {

        return repository.findByAssignmentIdAndIsDeletedFalse(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Assignment not found")
                );
    }

    private Faculty getValidFaculty(Long facultyId) {

        Faculty faculty = facultyService.getActiveFaculty(facultyId);

        if (faculty.getStatus() != FacultyStatus.ACTIVE
                || !Boolean.TRUE.equals(faculty.getUser().getEnabled())) {

            throw new IllegalArgumentException(
                    "Only active faculty members can be assigned subjects"
            );
        }

        if (!Boolean.TRUE.equals(faculty.getDepartment().getIsActive())) {
            throw new IllegalArgumentException(
                    "Faculty department is inactive"
            );
        }

        return faculty;
    }

    private Subject getValidSubject(Long subjectId) {

        Subject subject = subjectService.getActiveSubject(subjectId);

        if (!Boolean.TRUE.equals(subject.getIsActive())) {
            throw new IllegalArgumentException(
                    "Cannot assign an inactive subject"
            );
        }

        if (!Boolean.TRUE.equals(subject.getCourse().getIsActive())
                || !Boolean.TRUE.equals(subject.getSemester().getIsActive())) {
            throw new IllegalArgumentException(
                    "Subject course or semester is inactive"
            );
        }

        return subject;
    }

    private void validateDepartment(Faculty faculty, Subject subject) {

        Long facultyDepartmentId =
                faculty.getDepartment().getDepartmentId();

        Long subjectDepartmentId =
                subject.getCourse().getDepartment().getDepartmentId();

        if (!facultyDepartmentId.equals(subjectDepartmentId)) {
            throw new IllegalArgumentException(
                    "Faculty can only teach subjects belonging to their department"
            );
        }
    }

    private void validateDuplicate(
            Long facultyId,
            Long subjectId,
            String year,
            String section,
            Long excludeId) {

        boolean exists = repository
                .existsByFacultyFacultyIdAndSubjectSubjectIdAndAcademicYearAndSectionIgnoreCaseAndIsDeletedFalse(
                        facultyId,
                        subjectId,
                        year,
                        normalizeSection(section)
                );

        if (exists && excludeId != null) {
            exists = repository
                    .findAllByFacultyFacultyIdAndIsDeletedFalse(facultyId)
                    .stream()
                    .anyMatch(a ->
                            !a.getAssignmentId().equals(excludeId)
                                    && a.getSubject().getSubjectId().equals(subjectId)
                                    && a.getAcademicYear().equals(year)
                                    && a.getSection().equalsIgnoreCase(
                                    normalizeSection(section)
                            )
                    );
        }

        if (exists) {
            throw new IllegalArgumentException(
                    "This faculty-subject assignment already exists for the selected year and section"
            );
        }
    }

    private String normalizeSection(String section) {
        return section.trim().toUpperCase(Locale.ROOT);
    }

    private AssignmentResponse mapToResponse(
            FacultySubjectAssignment assignment) {

        Faculty faculty = assignment.getFaculty();
        Subject subject = assignment.getSubject();

        return new AssignmentResponse(
                assignment.getAssignmentId(),

                faculty.getFacultyId(),
                faculty.getEmployeeCode(),
                faculty.getUser().getFirstName() + " "
                        + faculty.getUser().getLastName(),

                subject.getSubjectId(),
                subject.getSubjectName(),
                subject.getSubjectCode(),

                faculty.getDepartment().getDepartmentId(),
                faculty.getDepartment().getDepartmentName(),

                subject.getCourse().getCourseId(),
                subject.getCourse().getCourseName(),

                subject.getSemester().getSemesterId(),
                subject.getSemester().getSemesterNumber(),

                assignment.getAcademicYear(),
                assignment.getSection(),
                assignment.getAssignedDate(),

                assignment.getIsActive(),

                assignment.getCreatedAt(),
                assignment.getUpdatedAt()
        );
    }
}