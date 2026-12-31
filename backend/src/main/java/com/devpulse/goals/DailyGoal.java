package com.devpulse.goals;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "daily_goals")
public class DailyGoal {

    @Id
    private UUID id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "title_key")
    private String titleKey;

    @Column(nullable = false, columnDefinition = "text")
    private String description;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false, length = 32)
    private String deadline;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private GoalPriority priority;

    @Column(nullable = false, length = 80)
    private String category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private GoalStatus status;

    @Column(nullable = false)
    private int target;

    @Column(name = "current_progress", nullable = false)
    private int currentProgress;

    @Column(nullable = false)
    private boolean archived;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @OneToMany(mappedBy = "goal", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("changedAt ASC")
    private List<GoalStatusHistory> statusHistory = new ArrayList<>();

    protected DailyGoal() {
    }

    DailyGoal(UUID id, GoalRequest request, Instant now) {
        this.id = id;
        this.createdAt = now;
        this.updatedAt = now;
        apply(request, now, true);
    }

    void update(GoalRequest request, Instant now) {
        apply(request, now, false);
        this.updatedAt = now;
    }

    private void apply(GoalRequest request, Instant now, boolean creating) {
        this.title = request.title().trim();
        this.titleKey = request.titleKey();
        this.description = request.description();
        this.dueDate = request.dueDate();
        this.deadline = request.deadline();
        this.priority = request.priority();
        this.category = request.category().trim();
        this.target = request.target();
        this.currentProgress = request.currentProgress();
        this.archived = request.archived();
        this.status = request.status();
        this.completedAt = request.status() == GoalStatus.completed
                ? (creating || this.completedAt == null ? now : this.completedAt)
                : null;

        if (creating || statusHistory.isEmpty() || statusHistory.get(statusHistory.size() - 1).getStatus() != request.status()) {
            statusHistory.add(new GoalStatusHistory(this, request.status(), now));
        }
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getTitleKey() {
        return titleKey;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public String getDeadline() {
        return deadline;
    }

    public GoalPriority getPriority() {
        return priority;
    }

    public String getCategory() {
        return category;
    }

    public GoalStatus getStatus() {
        return status;
    }

    public int getTarget() {
        return target;
    }

    public int getCurrentProgress() {
        return currentProgress;
    }

    public boolean isArchived() {
        return archived;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public List<GoalStatusHistory> getStatusHistory() {
        return List.copyOf(statusHistory);
    }
}
