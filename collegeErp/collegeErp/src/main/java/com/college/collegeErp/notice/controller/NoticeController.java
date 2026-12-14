package com.college.collegeErp.notice.controller;
import com.college.collegeErp.notice.dto.NoticeRequest;
import com.college.collegeErp.notice.entity.Notice;
import com.college.collegeErp.notice.service.NoticeService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/v1/notices") @RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class NoticeController {
 private final NoticeService service;
 @PostMapping @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')") public Notice create(@Valid @RequestBody NoticeRequest request,Authentication auth){return service.create(request,auth.getName());}
 @GetMapping public List<Notice> visible(){return service.visible();}
 @GetMapping("/admin") @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')") public List<Notice> all(){return service.all();}
 @DeleteMapping("/{id}") @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')") public String delete(@PathVariable Long id){service.delete(id);return "Notice deleted successfully";}
}
