package com.devpulse.reviews;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/code-reviews")
public class CodeReviewReportController {

    private final CodeReviewReportService service;

    public CodeReviewReportController(CodeReviewReportService service) {
        this.service = service;
    }

    @GetMapping
    public List<CodeReviewReportResponse> findAll() {
        return service.findAll();
    }

    @PostMapping
    public ResponseEntity<CodeReviewReportResponse> create(
            @Valid @RequestBody CodeReviewReportRequest request
    ) {
        CodeReviewReportResponse report = service.create(request);
        return ResponseEntity.created(URI.create("/api/code-reviews/" + report.id())).body(report);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping
    public ResponseEntity<Void> clear() {
        service.clear();
        return ResponseEntity.noContent().build();
    }
}
