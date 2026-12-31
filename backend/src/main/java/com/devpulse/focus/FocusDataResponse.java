package com.devpulse.focus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record FocusDataResponse(
        List<TaskResponse> tasks,
        List<SessionResponse> sessions,
        ActiveSessionResponse activeSession,
        int dailyGoalMinutes
) {
    public record DailyGoalResponse(int dailyGoalMinutes) {
    }

    public record TaskResponse(UUID id, String title, int plannedMinutes, Instant createdAt) {
        static TaskResponse from(FocusTask task) {
            return new TaskResponse(task.getId(), task.getTitle(), task.getPlannedMinutes(), task.getCreatedAt());
        }
    }

    public record SessionResponse(
            UUID id,
            UUID taskId,
            String taskTitle,
            Instant startedAt,
            Instant endedAt,
            long durationMs
    ) {
        static SessionResponse from(FocusSession session) {
            return new SessionResponse(
                    session.getId(),
                    session.getTaskId(),
                    session.getTaskTitle(),
                    session.getRunningSince() == null ? session.getStartedAt() : session.getRunningSince(),
                    session.getEndedAt(),
                    session.getDurationMs()
            );
        }
    }

    public record ActiveSessionResponse(
            UUID id,
            UUID taskId,
            String taskTitle,
            Instant startedAt,
            long accumulatedMs,
            boolean paused
    ) {
        static ActiveSessionResponse from(FocusSession session) {
            return new ActiveSessionResponse(
                    session.getId(),
                    session.getTaskId(),
                    session.getTaskTitle(),
                    session.getStartedAt(),
                    session.getAccumulatedMs(),
                    session.isPaused()
            );
        }
    }
}
