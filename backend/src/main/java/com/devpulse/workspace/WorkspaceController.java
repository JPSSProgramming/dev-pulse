package com.devpulse.workspace;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspace")
public class WorkspaceController {

    private final WorkspaceService service;

    public WorkspaceController(WorkspaceService service) {
        this.service = service;
    }

    @GetMapping
    public WorkspaceDataResponse getData() {
        return service.getData();
    }

    @PostMapping("/documents")
    public ResponseEntity<WorkspaceDataResponse.DocumentResponse> createDocument(
            @Valid @RequestBody WorkspaceDocumentRequest request
    ) {
        WorkspaceDataResponse.DocumentResponse created = service.createDocument(request);
        return ResponseEntity.created(URI.create("/api/workspace/documents/" + created.id())).body(created);
    }

    @PutMapping("/documents/{id}")
    public WorkspaceDataResponse.DocumentResponse updateDocument(
            @PathVariable UUID id,
            @Valid @RequestBody WorkspaceDocumentRequest request
    ) {
        return service.updateDocument(id, request);
    }

    @DeleteMapping("/documents/{id}")
    public ResponseEntity<Void> deleteDocument(@PathVariable UUID id) {
        service.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/folders")
    public ResponseEntity<WorkspaceDataResponse.FolderResponse> createFolder(
            @Valid @RequestBody WorkspaceFolderRequest request
    ) {
        WorkspaceDataResponse.FolderResponse created = service.createFolder(request);
        return ResponseEntity.created(URI.create("/api/workspace/folders/" + created.id())).body(created);
    }

    @DeleteMapping("/folders/{id}")
    public ResponseEntity<Void> deleteFolder(@PathVariable UUID id) {
        service.deleteFolder(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/resources")
    public ResponseEntity<WorkspaceDataResponse.ResourceResponse> createResource(
            @Valid @RequestBody WorkspaceResourceRequest request
    ) {
        WorkspaceDataResponse.ResourceResponse created = service.createResource(request);
        return ResponseEntity.created(URI.create("/api/workspace/resources/" + created.id())).body(created);
    }

    @DeleteMapping("/resources/{id}")
    public ResponseEntity<Void> deleteResource(@PathVariable UUID id) {
        service.deleteResource(id);
        return ResponseEntity.noContent().build();
    }
}
