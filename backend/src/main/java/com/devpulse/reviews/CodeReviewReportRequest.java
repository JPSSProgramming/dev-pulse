package com.devpulse.reviews;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public record CodeReviewReportRequest(
        UUID id,
        @NotBlank @Size(max = 200) String name,
        @DecimalMin("0.0") @DecimalMax("100.0") Double score,
        @NotNull List<@Valid Requirement> requirements,
        @NotNull List<@Valid Finding> findings
) {
    public record Requirement(
            @NotBlank @Size(max = 2000) String text,
            @NotNull RequirementStatus status
    ) {
    }

    public record Finding(
            @NotBlank @Size(max = 200) String id,
            @NotNull ReviewSeverity severity,
            @NotBlank @Size(max = 200) String title,
            @NotNull @Size(max = 20_000) String detail,
            @Size(max = 255) String titleKey,
            @Size(max = 255) String detailKey,
            Map<String, Integer> detailParams,
            @jakarta.validation.constraints.Min(1) Integer line
    ) {
    }
}
