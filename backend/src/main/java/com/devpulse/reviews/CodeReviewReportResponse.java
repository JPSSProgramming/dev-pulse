package com.devpulse.reviews;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CodeReviewReportResponse(
        UUID id,
        String name,
        Double score,
        List<CodeReviewReportRequest.Requirement> requirements,
        List<CodeReviewReportRequest.Finding> findings,
        Instant createdAt
) {
}
