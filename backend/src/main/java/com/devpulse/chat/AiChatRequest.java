package com.devpulse.chat;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AiChatRequest(
        @NotBlank @Size(max = 200) String title
) {
    public record RenameRequest(@NotBlank @Size(max = 200) String title) {
    }

    public record PinRequest(@NotNull Boolean pinned) {
    }

    public record MessageRequest(
            @NotNull ChatMessageRole role,
            @NotBlank @Size(max = 100_000) String content
    ) {
    }
}
