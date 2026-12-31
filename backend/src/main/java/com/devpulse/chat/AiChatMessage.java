package com.devpulse.chat;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_chat_messages")
public class AiChatMessage {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "chat_id", nullable = false)
    private AiChat chat;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private ChatMessageRole role;

    @Column(nullable = false, columnDefinition = "text")
    private String content;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected AiChatMessage() {
    }

    AiChatMessage(UUID id, AiChat chat, ChatMessageRole role, String content, Instant createdAt) {
        this.id = id;
        this.chat = chat;
        this.role = role;
        this.content = content;
        this.createdAt = createdAt;
    }

    AiChatResponse.MessageResponse toResponse() {
        return new AiChatResponse.MessageResponse(id, role, content, createdAt);
    }

    UUID chatId() {
        return chat.getId();
    }
}
