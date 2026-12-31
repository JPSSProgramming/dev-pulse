package com.devpulse.api;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ApiTesterResponse(
        List<SavedRequestResponse> savedRequests,
        List<HistoryEntryResponse> history
) {
    public record SavedRequestResponse(
            UUID id,
            String name,
            ApiRequestDraft request,
            Instant createdAt
    ) {
    }

    public record HistoryEntryResponse(
            UUID id,
            HttpMethod method,
            String url,
            Integer status,
            long durationMs,
            Instant createdAt
    ) {
    }
}
