package com.devpulse.reviews;

import com.devpulse.common.UtcTime;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "code_review_reports")
public class CodeReviewReport {

    private static final TypeReference<List<CodeReviewReportRequest.Requirement>> REQUIREMENTS_TYPE =
            new TypeReference<>() { };
    private static final TypeReference<List<CodeReviewReportRequest.Finding>> FINDINGS_TYPE =
            new TypeReference<>() { };

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String name;

    private Double score;

    @Column(name = "requirements_json", nullable = false, columnDefinition = "text")
    private String requirementsJson;

    @Column(name = "findings_json", nullable = false, columnDefinition = "text")
    private String findingsJson;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected CodeReviewReport() {
    }

    CodeReviewReport(UUID id, CodeReviewReportRequest request, ObjectMapper mapper) {
        this.id = id;
        this.name = request.name().trim();
        this.score = request.score();
        this.requirementsJson = writeJson(mapper, request.requirements());
        this.findingsJson = writeJson(mapper, request.findings());
        this.createdAt = UtcTime.now();
    }

    CodeReviewReportResponse toResponse(ObjectMapper mapper) {
        return new CodeReviewReportResponse(
                id,
                name,
                score,
                readJson(mapper, requirementsJson, REQUIREMENTS_TYPE),
                readJson(mapper, findingsJson, FINDINGS_TYPE),
                createdAt
        );
    }

    boolean matches(CodeReviewReportRequest request, ObjectMapper mapper) {
        return name.equals(request.name().trim()) &&
                Objects.equals(score, request.score()) &&
                readJson(mapper, requirementsJson, REQUIREMENTS_TYPE).equals(request.requirements()) &&
                readJson(mapper, findingsJson, FINDINGS_TYPE).equals(request.findings());
    }

    private static String writeJson(ObjectMapper mapper, Object value) {
        try {
            return mapper.writeValueAsString(value);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize code review report", exception);
        }
    }

    private static <T> T readJson(ObjectMapper mapper, String value, TypeReference<T> type) {
        try {
            return mapper.readValue(value, type);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not restore code review report", exception);
        }
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
