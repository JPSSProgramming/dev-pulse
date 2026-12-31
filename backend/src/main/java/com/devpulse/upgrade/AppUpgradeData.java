package com.devpulse.upgrade;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

public record AppUpgradeData(
        @NotNull @Size(max = 200) String projectName,
        @NotNull @Size(max = 2048) String githubUrl,
        @NotNull @Size(max = 500) List<@Valid UpgradeFile> files,
        @NotNull @Size(max = 1024) String activeFilePath,
        @NotNull @Size(max = 120) String targetLanguage,
        @NotNull @Size(max = 500_000) String migrationDraft,
        @Valid UpgradeAnalysis latestAnalysis,
        @NotNull @Size(max = 100) List<@Valid UpgradeAnalysis> analysisHistory,
        @NotNull @Size(max = 500) List<@NotBlank @Size(max = 255) String> reviewedRecommendations,
        @NotNull @Valid UpgradeValidation validation
) {
    public static AppUpgradeData empty() {
        return new AppUpgradeData(
                "",
                "",
                List.of(),
                "",
                "",
                "",
                null,
                List.of(),
                List.of(),
                new UpgradeValidation(false, false, false, "")
        );
    }

    public record UpgradeFile(
            @NotBlank @Size(max = 1024) String path,
            @NotNull @Size(max = 2_000_000) String originalContent,
            @NotNull @Size(max = 2_000_000) String content,
            @Min(0) long size,
            @NotNull @Size(max = 80) String language,
            @NotNull FileReviewStatus reviewStatus
    ) {
    }

    public enum FileReviewStatus {
        unchanged,
        pending,
        accepted
    }

    public record UpgradeAnalysis(
            @NotBlank String analyzedAt,
            @Min(0) int fileCount,
            @NotNull List<@Valid LanguageCount> languages,
            @NotNull List<@NotBlank String> frameworks,
            @Min(0) int dependencyCount,
            @NotNull List<@Valid Dependency> dependencies,
            @NotNull List<@Valid DuplicateLine> duplicateLines,
            @Min(0) int todoCount,
            @Min(0) int importCount,
            @NotNull List<@NotNull List<@NotBlank String>> circularDependencies,
            @NotNull List<@Valid LargeFile> largeFiles,
            @NotNull List<@Valid PerformanceFinding> performanceFindings,
            @NotNull List<@Valid ArchitectureFinding> architectureFindings
    ) {
    }

    public record LanguageCount(@NotBlank String name, @Min(0) int count) {
    }

    public record Dependency(
            @NotBlank String name,
            @NotBlank String version,
            @NotBlank String source,
            Boolean invalidManifest
    ) {
    }

    public record DuplicateLine(@NotNull String line, @NotNull List<@NotBlank String> locations) {
    }

    public record LargeFile(@NotBlank String path, @Min(0) int lines) {
    }

    public enum PerformanceRule {
        debugOutput,
        broadSqlSelection,
        repeatedParsing,
        todoMarker,
        weakType,
        nestedLoop
    }

    public enum ArchitectureRule {
        circularImports,
        manyRootFiles,
        largeFiles
    }

    public enum FindingSeverity {
        high,
        medium,
        low
    }

    public record PerformanceFinding(
            @NotBlank String file,
            @Min(1) int line,
            PerformanceRule rule,
            @Size(max = 200) String title,
            @Size(max = 2000) String detail,
            @NotNull FindingSeverity severity
    ) {
    }

    public record ArchitectureFinding(
            ArchitectureRule rule,
            @Size(max = 200) String title,
            @Size(max = 2000) String detail,
            @NotNull List<@NotBlank String> files
    ) {
    }

    public record UpgradeValidation(
            boolean buildReviewed,
            boolean testsReviewed,
            boolean functionalityReviewed,
            @NotNull @Size(max = 5000) String notes
    ) {
    }
}
