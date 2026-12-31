package com.devpulse.code;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CodeSessionRequest(
        @NotBlank @Size(max = 200) String name,
        @NotBlank String language,
        @NotNull String source,
        @Valid List<ProjectFileRequest> projectFiles,
        @Size(max = 1024) String activeFilePath
) {
}
