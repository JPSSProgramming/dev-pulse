package com.devpulse.code;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "code_sessions")
public class CodeSession {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, length = 24)
    private String language;

    @Column(nullable = false, columnDefinition = "text")
    private String source;

    @ElementCollection
    @CollectionTable(name = "code_project_files", joinColumns = @JoinColumn(name = "session_id"))
    @OrderColumn(name = "file_order")
    private List<ProjectFileEntry> projectFiles = new ArrayList<>();

    @Column(name = "active_file_path", length = 1024)
    private String activeFilePath;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected CodeSession() {
    }

    CodeSession(UUID id, CodeSessionRequest request, Instant now) {
        this.id = id;
        this.createdAt = now;
        apply(request, now);
    }

    void update(CodeSessionRequest request, Instant now) {
        apply(request, now);
    }

    private void apply(CodeSessionRequest request, Instant now) {
        name = request.name().trim();
        language = request.language();
        source = request.source();
        projectFiles = request.projectFiles() == null
                ? new ArrayList<>()
                : new ArrayList<>(request.projectFiles().stream()
                        .map(file -> new ProjectFileEntry(file.path().trim(), file.content()))
                        .toList());
        activeFilePath = request.activeFilePath();
        updatedAt = now;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getLanguage() {
        return language;
    }

    public String getSource() {
        return source;
    }

    public List<ProjectFileEntry> getProjectFiles() {
        return List.copyOf(projectFiles);
    }

    public String getActiveFilePath() {
        return activeFilePath;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
