package com.devpulse.goals;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record GoalResponse(
        UUID id,
        String title,
        String titleKey,
        String description,
        LocalDate dueDate,
        String deadline,
        GoalPriority priority,
        String category,
        GoalStatus status,
        int target,
        int currentProgress,
        boolean archived,
        Instant createdAt,
        Instant updatedAt,
        Instant completedAt,
        List<StatusChangeResponse> statusHistory
) {
    static GoalResponse from(DailyGoal goal) {
        return new GoalResponse(
                goal.getId(),
                goal.getTitle(),
                goal.getTitleKey(),
                goal.getDescription(),
                goal.getDueDate(),
                goal.getDeadline(),
                goal.getPriority(),
                goal.getCategory(),
                goal.getStatus(),
                goal.getTarget(),
                goal.getCurrentProgress(),
                goal.isArchived(),
                goal.getCreatedAt(),
                goal.getUpdatedAt(),
                goal.getCompletedAt(),
                goal.getStatusHistory().stream()
                        .map(change -> new StatusChangeResponse(change.getStatus(), change.getChangedAt()))
                        .toList()
        );
    }

    public record StatusChangeResponse(GoalStatus status, Instant changedAt) {
    }
}
