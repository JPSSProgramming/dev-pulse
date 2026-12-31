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
@Table(name = "workspace_resources")
public class WorkspaceResource {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 2048)
    private String url;

    @Column(nullable = false, columnDefinition = "text")
    private String description;

    @Column(nullable = false, length = 80)
    private String category;

    @ElementCollection
    @CollectionTable(name = "workspace_resource_tags", joinColumns = @JoinColumn(name = "resource_id"))
    @OrderColumn(name = "tag_order")
    @Column(name = "tag_value", nullable = false, length = 80)
    private List<String> tags = new ArrayList<>();

    @Column(name = "favorite_flag", nullable = false)
    private boolean favorite;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected WorkspaceResource() {
    }

    WorkspaceResource(UUID id, WorkspaceResourceRequest request, Instant createdAt) {
        this.id = id;
        this.title = request.title().trim();
        this.url = request.url().trim();
        this.description = request.description();
        this.category = request.category().trim();
        this.tags = new ArrayList<>(request.tags().stream()
                .map(String::trim)
                .filter(tag -> !tag.isEmpty())
                .distinct()
                .toList());
        this.favorite = request.favorite();
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getUrl() {
        return url;
    }

    public String getDescription() {
        return description;
    }

    public String getCategory() {
        return category;
    }

    public List<String> getTags() {
        return List.copyOf(tags);
    }

    public boolean isFavorite() {
        return favorite;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
