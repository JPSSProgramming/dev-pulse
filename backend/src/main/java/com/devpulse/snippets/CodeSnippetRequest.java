package com.devpulse.snippets;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CodeSnippetRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 80) String language,
        @NotNull @Size(max = 1000) String description,
        @NotBlank @Size(max = 200_000) String code
) {
}
