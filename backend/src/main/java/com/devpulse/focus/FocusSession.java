package com.devpulse.focus;

import com.devpulse.common.ConflictException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "focus_sessions")
public class FocusSession {

    @Id
    private UUID id;

    @Column(name = "task_id")
    private UUID taskId;

    @Column(name = "task_title", nullable = false, length = 200)
    private String taskTitle;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    @Column(name = "running_since")
    private Instant runningSince;

    @Column(name = "ended_at")
    private Instant endedAt;

    @Column(name = "accumulated_ms", nullable = false)
    private long accumulatedMs;

    @Column(name = "duration_ms", nullable = false)
    private long durationMs;

    @Column(nullable = false)
    private boolean paused;

    protected FocusSession() {
    }

    FocusSession(UUID id, UUID taskId, String taskTitle, Instant startedAt) {
        this.id = id;
        this.taskId = taskId;
        this.taskTitle = taskTitle;
        this.startedAt = startedAt;
        this.runningSince = startedAt;
    }

    void pause(Instant now) {
        if (endedAt != null) {
            throw new ConflictException("A completed focus session cannot be paused");
        }
        if (paused) {
            throw new ConflictException("The focus session is already paused");
        }
        accumulatedMs += Math.max(0, Duration.between(runningSince, now).toMillis());
        paused = true;
        runningSince = null;
    }

    void resume(Instant now) {
        if (endedAt != null) {
            throw new ConflictException("A completed focus session cannot be resumed");
        }
        if (!paused) {
            throw new ConflictException("The focus session is not paused");
        }
        runningSince = now;
        paused = false;
    }

    void complete(Instant now) {
        if (endedAt != null) {
            throw new ConflictException("The focus session is already completed");
        }
        if (runningSince != null) {
            accumulatedMs += Math.max(0, Duration.between(runningSince, now).toMillis());
        }
        durationMs = accumulatedMs;
        endedAt = now;
        paused = false;
        runningSince = null;
    }

    boolean isActive() {
        return endedAt == null;
    }

    public UUID getId() {
        return id;
    }

    public UUID getTaskId() {
        return taskId;
    }

    public String getTaskTitle() {
        return taskTitle;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getRunningSince() {
        return runningSince;
    }

    public Instant getEndedAt() {
        return endedAt;
    }

    public long getAccumulatedMs() {
        return accumulatedMs;
    }

    public long getDurationMs() {
        return durationMs;
    }

    public boolean isPaused() {
        return paused;
    }
}
