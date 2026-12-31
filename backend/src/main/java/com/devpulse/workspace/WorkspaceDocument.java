package com.devpulse.workspace;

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
@Table(name = "workspace_documents")
public class WorkspaceDocument {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 40)
    private String type;

    @Column(nullable = false, length = 24)
    private String status;

    @Column(nullable = false, columnDefinition = "text")
    private String content;

    @Column(name = "folder_id")
    private UUID folderId;

    @ElementCollection
    @CollectionTable(name = "workspace_document_tags", joinColumns = @JoinColumn(name = "document_id"))
    @OrderColumn(name = "tag_order")
    @Column(name = "tag_value", nullable = false, length = 80)
    private List<String> tags = new ArrayList<>();

    @Column(name = "favorite_flag", nullable = false)
    private boolean favorite;

    @Column(nullable = false)
    private boolean archived;

    @Column(nullable = false)
    private boolean deleted;

    @Column(length = 200)
    private String project;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected WorkspaceDocument() {
    }

    WorkspaceDocument(UUID id, WorkspaceDocumentRequest request, Instant now) {
        this.id = id;
        this.createdAt = now;
        apply(request, now);
    }

    void update(WorkspaceDocumentRequest request, Instant now) {
        apply(request, now);
    }

    private void apply(WorkspaceDocumentRequest request, Instant now) {
        title = request.title().trim();
        type = request.type();
        status = request.status();
        content = request.content();
        folderId = request.folderId();
        tags = new ArrayList<>(request.tags().stream()
                .map(String::trim)
                .filter(tag -> !tag.isEmpty())
                .distinct()
                .toList());
        favorite = request.favorite();
        archived = request.archived();
        deleted = request.deleted();
        project = request.project() == null || request.project().isBlank() ? null : request.project().trim();
        updatedAt = now;
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getType() {
        return type;
    }

    public String getStatus() {
        return status;
    }

    public String getContent() {
        return content;
    }

    public UUID getFolderId() {
        return folderId;
    }

    public List<String> getTags() {
        return List.copyOf(tags);
    }

    public boolean isFavorite() {
        return favorite;
    }

    public boolean isArchived() {
        return archived;
    }

    public boolean isDeleted() {
        return deleted;
    }

    public String getProject() {
        return project;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
