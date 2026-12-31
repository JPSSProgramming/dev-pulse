package com.devpulse.chat;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AiChatResponse(
        UUID id,
        String title,
        List<MessageResponse> messages,
        Instant createdAt,
        Instant updatedAt,
        boolean pinned
) {
    static AiChatResponse from(AiChat chat, List<AiChatMessage> messages) {
        return new AiChatResponse(
                chat.getId(),
                chat.getTitle(),
                messages.stream().map(AiChatMessage::toResponse).toList(),
                chat.getCreatedAt(),
                chat.getUpdatedAt(),
                chat.isPinned()
        );
    }

    public record MessageResponse(
            UUID id,
            ChatMessageRole role,
            String content,
            Instant createdAt
    ) {
    }
}
