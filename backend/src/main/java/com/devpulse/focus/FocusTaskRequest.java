package com.devpulse.focus;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FocusTaskRequest(
        @NotBlank @Size(max = 200) String title,
        @Min(1) int plannedMinutes
) {
}
