package com.college.collegeErp.assistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatRequest(
        @NotBlank(message = "Please enter a question.")
        @Size(max = 1000, message = "Question must be 1000 characters or fewer.")
        String message
) {}
