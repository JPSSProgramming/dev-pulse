package com.devpulse.code;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CodeSessionResponse(
        UUID id,
        String name,
        String language,
        String source,
        List<ProjectFileEntryResponse> projectFiles,
        String activeFilePath,
        Instant createdAt,
        Instant updatedAt
) {
    static CodeSessionResponse from(CodeSession session) {
        return new CodeSessionResponse(
                session.getId(),
                session.getName(),
                session.getLanguage(),
                session.getSource(),
                session.getProjectFiles().stream()
                        .map(file -> new ProjectFileEntryResponse(file.getPath(), file.getContent()))
                        .toList(),
                session.getActiveFilePath(),
                session.getCreatedAt(),
                session.getUpdatedAt()
        );
    }

    public record ProjectFileEntryResponse(String path, String content) {
    }
}
