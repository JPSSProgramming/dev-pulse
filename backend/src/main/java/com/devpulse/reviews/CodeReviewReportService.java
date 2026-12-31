package com.devpulse.reviews;

import com.devpulse.common.ResourceNotFoundException;
import com.devpulse.common.ConflictException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CodeReviewReportService {

    private static final int MAX_REPORTS = 50;

    private final CodeReviewReportRepository repository;
    private final ObjectMapper objectMapper;

    public CodeReviewReportService(CodeReviewReportRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public List<CodeReviewReportResponse> findAll() {
        return repository.findAllByOrderByCreatedAtDesc().stream()
                .limit(MAX_REPORTS)
                .map(report -> report.toResponse(objectMapper))
                .toList();
    }

    @Transactional
    public CodeReviewReportResponse create(CodeReviewReportRequest request) {
        UUID id = request.id() == null ? UUID.randomUUID() : request.id();
        CodeReviewReport existing = repository.findById(id).orElse(null);
        if (existing != null) {
            if (!existing.matches(request, objectMapper)) {
                throw new ConflictException("Code review report ID already exists with different content");
            }
            return existing.toResponse(objectMapper);
        }
        CodeReviewReport report = repository.save(new CodeReviewReport(id, request, objectMapper));
        List<CodeReviewReport> reports = repository.findAllByOrderByCreatedAtDesc();
        if (reports.size() > MAX_REPORTS) {
            repository.deleteAll(reports.subList(MAX_REPORTS, reports.size()));
        }
        return report.toResponse(objectMapper);
    }

    @Transactional
    public void delete(UUID id) {
        CodeReviewReport report = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Code review report", id));
        repository.delete(report);
    }

    @Transactional
    public void clear() {
        repository.deleteAllInBatch();
    }
}
