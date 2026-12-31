package com.devpulse.chat;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_chats")
public class AiChat {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false)
    private boolean pinned;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AiChat() {
    }

    AiChat(UUID id, String title, Instant now) {
        this.id = id;
        this.title = title.trim();
        this.createdAt = now;
        this.updatedAt = now;
    }

    void rename(String nextTitle, Instant now) {
        title = nextTitle.trim();
        updatedAt = now;
    }

    void setPinned(boolean nextPinned, Instant now) {
        pinned = nextPinned;
        updatedAt = now;
    }

    void touch(Instant now) {
        updatedAt = now;
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public boolean isPinned() {
        return pinned;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
