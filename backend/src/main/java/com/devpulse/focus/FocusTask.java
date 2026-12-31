package com.devpulse.focus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "focus_tasks")
public class FocusTask {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "planned_minutes", nullable = false)
    private int plannedMinutes;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected FocusTask() {
    }

    FocusTask(UUID id, String title, int plannedMinutes, Instant createdAt) {
        this.id = id;
        this.title = title.trim();
        this.plannedMinutes = plannedMinutes;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public int getPlannedMinutes() {
        return plannedMinutes;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
