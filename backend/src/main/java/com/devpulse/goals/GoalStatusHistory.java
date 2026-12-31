package com.devpulse.goals;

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
@Table(name = "goal_status_history")
public class GoalStatusHistory {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "goal_id", nullable = false)
    private DailyGoal goal;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private GoalStatus status;

    @Column(name = "changed_at", nullable = false)
    private Instant changedAt;

    protected GoalStatusHistory() {
    }

    GoalStatusHistory(DailyGoal goal, GoalStatus status, Instant changedAt) {
        this.id = UUID.randomUUID();
        this.goal = goal;
        this.status = status;
        this.changedAt = changedAt;
    }

    public UUID getId() {
        return id;
    }

    public GoalStatus getStatus() {
        return status;
    }

    public Instant getChangedAt() {
        return changedAt;
    }
}
