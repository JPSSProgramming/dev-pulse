package com.devpulse.workspace;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record WorkspaceDataResponse(
        List<DocumentResponse> documents,
        List<FolderResponse> folders,
        List<ResourceResponse> resources,
        List<String> tags
) {
    static WorkspaceDataResponse from(
            List<WorkspaceDocument> documents,
            List<WorkspaceFolder> folders,
            List<WorkspaceResource> resources
    ) {
        List<DocumentResponse> documentResponses = documents.stream().map(DocumentResponse::from).toList();
        List<FolderResponse> folderResponses = folders.stream().map(FolderResponse::from).toList();
        List<ResourceResponse> resourceResponses = resources.stream().map(ResourceResponse::from).toList();
        List<String> allTags = java.util.stream.Stream.concat(
                        documents.stream().flatMap(document -> document.getTags().stream()),
                        resources.stream().flatMap(resource -> resource.getTags().stream()))
                .distinct()
                .sorted(String.CASE_INSENSITIVE_ORDER)
                .toList();
        return new WorkspaceDataResponse(documentResponses, folderResponses, resourceResponses, allTags);
    }

    public record DocumentResponse(
            UUID id,
            String title,
            String type,
            String status,
            String content,
            UUID folderId,
            List<String> tags,
            boolean favorite,
            boolean archived,
            boolean deleted,
            Instant createdAt,
            Instant updatedAt,
            String project
    ) {
        static DocumentResponse from(WorkspaceDocument document) {
            return new DocumentResponse(
                    document.getId(),
                    document.getTitle(),
                    document.getType(),
                    document.getStatus(),
                    document.getContent(),
                    document.getFolderId(),
                    document.getTags(),
                    document.isFavorite(),
                    document.isArchived(),
                    document.isDeleted(),
                    document.getCreatedAt(),
                    document.getUpdatedAt(),
                    document.getProject()
            );
        }
    }

    public record FolderResponse(UUID id, String name, UUID parentId) {
        static FolderResponse from(WorkspaceFolder folder) {
            return new FolderResponse(folder.getId(), folder.getName(), folder.getParentId());
        }
    }

    public record ResourceResponse(
            UUID id,
            String title,
            String url,
            String description,
            String category,
            List<String> tags,
            boolean favorite,
            Instant createdAt
    ) {
        static ResourceResponse from(WorkspaceResource resource) {
            return new ResourceResponse(
                    resource.getId(),
                    resource.getTitle(),
                    resource.getUrl(),
                    resource.getDescription(),
                    resource.getCategory(),
                    resource.getTags(),
                    resource.isFavorite(),
                    resource.getCreatedAt()
            );
        }
    }
}
