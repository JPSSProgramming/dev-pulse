package com.devpulse.api;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "api_saved_requests")
public class SavedApiRequest {

    @Id
    private UUID id;

    @Column(nullable = false, length = 120)
    private String name;

    @Embedded
    private RequestDraft draft;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected SavedApiRequest() {
    }

    SavedApiRequest(UUID id, String name, ApiRequestDraft request, Instant createdAt) {
        this.id = id;
        this.name = name.trim();
        this.draft = new RequestDraft(request);
        this.createdAt = createdAt;
    }

    ApiTesterResponse.SavedRequestResponse toResponse() {
        return new ApiTesterResponse.SavedRequestResponse(
                id,
                name,
                draft.toRequest(),
                createdAt
        );
    }

    @Embeddable
    public static class RequestDraft {

        @Enumerated(EnumType.STRING)
        @Column(name = "method", nullable = false, length = 8)
        private HttpMethod method;

        @Column(name = "url", nullable = false, length = 4096)
        private String url;

        @Column(name = "query_text", nullable = false, columnDefinition = "text")
        private String query;

        @Column(name = "headers_text", nullable = false, columnDefinition = "text")
        private String headers;

        @Column(name = "body_text", nullable = false, columnDefinition = "text")
        private String body;

        @Enumerated(EnumType.STRING)
        @Column(name = "body_type", nullable = false, length = 16)
        private RequestBodyType bodyType;

        protected RequestDraft() {
        }

        RequestDraft(ApiRequestDraft request) {
            method = request.method();
            url = request.url();
            query = request.query();
            headers = request.headers();
            body = request.body();
            bodyType = request.bodyType();
        }

        ApiRequestDraft toRequest() {
            return new ApiRequestDraft(method, url, query, headers, body, bodyType);
        }
    }

    public record SavedRequestRequest(
            @NotBlank @Size(max = 120) String name,
            @NotNull @Valid ApiRequestDraft request
    ) {
    }

    public UUID getId() {
        return id;
    }
}
