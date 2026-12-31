package com.devpulse.goals;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record GoalRequest(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 255) String titleKey,
        @NotNull String description,
        @NotNull LocalDate dueDate,
        @NotNull String deadline,
        @NotNull GoalPriority priority,
        @NotBlank @Size(max = 80) String category,
        @NotNull GoalStatus status,
        @Min(1) int target,
        @Min(0) int currentProgress,
        boolean archived
) {
}
