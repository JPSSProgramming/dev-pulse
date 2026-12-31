package com.devpulse.api;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ApiRequestDraft(
        @NotNull HttpMethod method,
        @NotNull @Size(max = 4096) String url,
        @NotNull @Size(max = 100_000) String query,
        @NotNull @Size(max = 100_000) String headers,
        @NotNull @Size(max = 1_000_000) String body,
        @NotNull RequestBodyType bodyType
) {
}
