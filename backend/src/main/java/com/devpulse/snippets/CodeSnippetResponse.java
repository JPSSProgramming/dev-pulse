package com.devpulse.snippets;

import java.time.Instant;
import java.util.UUID;

public record CodeSnippetResponse(
        UUID id,
        String title,
        String language,
        String description,
        String code,
        Instant createdAt,
        Instant updatedAt
) {
    static CodeSnippetResponse from(CodeSnippet snippet) {
        return new CodeSnippetResponse(
                snippet.getId(),
                snippet.getTitle(),
                snippet.getLanguage(),
                snippet.getDescription(),
                snippet.getCode(),
                snippet.getCreatedAt(),
                snippet.getUpdatedAt()
        );
    }
}
