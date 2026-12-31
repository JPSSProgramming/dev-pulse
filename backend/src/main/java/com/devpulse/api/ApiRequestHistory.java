package com.devpulse.api;

import com.devpulse.common.UtcTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import java.time.Instant;
import java.util.UUID;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "api_request_history")
public class ApiRequestHistory {

    @Id
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 8)
    private HttpMethod method;

    @Column(nullable = false, length = 4096)
    private String url;

    private Integer status;

    @Column(name = "duration_ms", nullable = false)
    private long durationMs;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected ApiRequestHistory() {
    }

    ApiRequestHistory(ApiRequestHistoryRequest request) {
        id = UUID.randomUUID();
        method = request.method();
        url = request.url();
        status = request.status();
        durationMs = request.durationMs();
        createdAt = UtcTime.now();
    }

    ApiTesterResponse.HistoryEntryResponse toResponse() {
        return new ApiTesterResponse.HistoryEntryResponse(id, method, url, status, durationMs, createdAt);
    }

    public record ApiRequestHistoryRequest(
            @NotNull HttpMethod method,
                @NotBlank @Size(max = 4096) String url,
                @Min(100) @Max(599)
            Integer status,
            @Min(0) long durationMs
    ) {
    }
}
