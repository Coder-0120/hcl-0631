package com.college.collegeErp.assistant.controller;

import com.college.collegeErp.assistant.dto.ChatRequest;
import com.college.collegeErp.assistant.dto.ChatResponse;
import com.college.collegeErp.assistant.service.CollegeAssistantService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/assistant")
@RequiredArgsConstructor
public class CollegeAssistantController {

    private final CollegeAssistantService assistantService;

    @PostMapping("/chat")
    @PreAuthorize("hasRole('ADMIN')")
    public ChatResponse chat(@Valid @RequestBody ChatRequest request) {
        return assistantService.ask(request.message().trim());
    }
}
