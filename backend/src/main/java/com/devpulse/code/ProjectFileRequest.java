package com.devpulse.code;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectFileRequest(
        @NotBlank @Size(max = 1024) String path,
        @NotNull String content
) {
}
