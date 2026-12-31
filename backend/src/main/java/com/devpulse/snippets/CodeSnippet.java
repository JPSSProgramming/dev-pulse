package com.devpulse.snippets;

import com.devpulse.common.UtcTime;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "code_snippets")
public class CodeSnippet {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 80)
    private String language;

    @Column(nullable = false, length = 1000)
    private String description;

    @Column(nullable = false, columnDefinition = "text")
    private String code;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected CodeSnippet() {
    }

    CodeSnippet(UUID id, CodeSnippetRequest request) {
        this.id = id;
        this.createdAt = UtcTime.now();
        update(request);
    }

    void update(CodeSnippetRequest request) {
        title = request.title().trim();
        language = request.language().trim();
        description = request.description().trim();
        code = request.code();
        updatedAt = UtcTime.now();
    }

    UUID getId() {
        return id;
    }

    String getTitle() {
        return title;
    }

    String getLanguage() {
        return language;
    }

    String getDescription() {
        return description;
    }

    String getCode() {
        return code;
    }

    Instant getCreatedAt() {
        return createdAt;
    }

    Instant getUpdatedAt() {
        return updatedAt;
    }
}
