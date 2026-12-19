package com.college.collegeErp.result.dto;
public record ExamResultResponse(Long resultId, Long examId, String examName,
    Long studentId, String studentName, String enrollmentNumber, Long enrollmentId,
    Double maxMarks, Double obtainedMarks, Double percentage, String grade,
    Boolean passed, String remarks, Long sessionId, String sessionName, String subjectName,
    String departmentName, String courseName) {}
