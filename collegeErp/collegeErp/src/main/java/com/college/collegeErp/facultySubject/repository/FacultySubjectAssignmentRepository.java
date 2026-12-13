package com.college.collegeErp.facultySubject.repository;

import com.college.collegeErp.facultySubject.entity.FacultySubjectAssignment;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FacultySubjectAssignmentRepository
        extends JpaRepository<FacultySubjectAssignment, Long> {

    Optional<FacultySubjectAssignment>
    findByAssignmentIdAndIsDeletedFalse(Long id);

    Optional<FacultySubjectAssignment>
    findByAssignmentIdAndIsDeletedTrue(Long id);

    boolean existsByFacultyFacultyIdAndSubjectSubjectIdAndAcademicYearAndSectionIgnoreCaseAndIsDeletedFalse(
            Long facultyId,
            Long subjectId,
            String academicYear,
            String section
    );

    List<FacultySubjectAssignment> findAllByIsDeletedFalse();

    List<FacultySubjectAssignment>
    findAllByFacultyFacultyIdAndIsDeletedFalse(Long facultyId);

    List<FacultySubjectAssignment>
    findAllBySubjectSubjectIdAndIsDeletedFalse(Long subjectId);

    List<FacultySubjectAssignment>
    findAllByAcademicYearAndIsDeletedFalse(String academicYear);

    Optional<FacultySubjectAssignment>
    findByAssignmentIdAndIsDeletedFalseAndIsActiveTrue(Long assignmentId);
}