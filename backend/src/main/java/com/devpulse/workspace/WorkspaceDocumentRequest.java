package com.devpulse.workspace;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;

public record WorkspaceDocumentRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank String type,
        @NotBlank String status,
        @NotNull String content,
        UUID folderId,
        @NotNull List<@NotBlank @Size(max = 80) String> tags,
        boolean favorite,
        boolean archived,
        boolean deleted,
        @Size(max = 200) String project
) {
}
