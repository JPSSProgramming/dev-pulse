package com.devpulse.workspace;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record WorkspaceResourceRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 2048) String url,
        @NotNull String description,
        @NotBlank @Size(max = 80) String category,
        @NotNull List<@NotBlank @Size(max = 80) String> tags,
        boolean favorite
) {
}
