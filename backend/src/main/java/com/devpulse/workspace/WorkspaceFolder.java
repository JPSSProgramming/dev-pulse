package com.devpulse.workspace;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "workspace_folders")
public class WorkspaceFolder {

    @Id
    private UUID id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "parent_id")
    private UUID parentId;

    protected WorkspaceFolder() {
    }

    WorkspaceFolder(UUID id, String name, UUID parentId) {
        this.id = id;
        this.name = name.trim();
        this.parentId = parentId;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public UUID getParentId() {
        return parentId;
    }
}
