package com.college.collegeErp.examination.dto;

import com.college.collegeErp.examination.enums.ExamStatus;
import com.college.collegeErp.examination.enums.ExamType;
import java.time.LocalDate;

public record ExamResponse(Long examId, String examName, ExamType examType,
    Long assignmentId, Long subjectId, String subjectName, String subjectCode,
    String facultyName, String academicYear, String section, LocalDate examDate,
    Double maxMarks, Double passMarks, ExamStatus status, Long sessionId, String submissionStatus,
    String departmentName, String courseName, String semesterName) {}
