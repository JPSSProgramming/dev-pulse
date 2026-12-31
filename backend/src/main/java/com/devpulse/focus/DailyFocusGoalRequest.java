package com.devpulse.focus;

import jakarta.validation.constraints.Min;

public record DailyFocusGoalRequest(@Min(1) int dailyGoalMinutes) {
}
