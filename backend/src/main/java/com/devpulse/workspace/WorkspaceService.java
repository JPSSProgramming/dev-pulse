package com.devpulse.workspace;

import com.devpulse.common.ResourceNotFoundException;
import com.devpulse.common.ConflictException;
import com.devpulse.common.UtcTime;
import java.net.URI;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WorkspaceService {

    private static final Set<String> DOCUMENT_TYPES = Set.of(
            "Technical Specification", "Documentation", "Notes", "Idea", "Learning Notes"
    );
    private static final Set<String> DOCUMENT_STATUSES = Set.of("Draft", "In Progress", "Completed");

    private final WorkspaceDocumentRepository documentRepository;
    private final WorkspaceFolderRepository folderRepository;
    private final WorkspaceResourceRepository resourceRepository;

    public WorkspaceService(
            WorkspaceDocumentRepository documentRepository,
            WorkspaceFolderRepository folderRepository,
            WorkspaceResourceRepository resourceRepository
    ) {
        this.documentRepository = documentRepository;
        this.folderRepository = folderRepository;
        this.resourceRepository = resourceRepository;
    }

    @Transactional(readOnly = true)
    public WorkspaceDataResponse getData() {
        return WorkspaceDataResponse.from(
                documentRepository.findAllByOrderByUpdatedAtDesc(),
                folderRepository.findAllByOrderByNameAsc(),
                resourceRepository.findAllByOrderByCreatedAtDesc()
        );
    }

    @Transactional
    public WorkspaceDataResponse.DocumentResponse createDocument(WorkspaceDocumentRequest request) {
        validateDocument(request);
        validateFolder(request.folderId());
        WorkspaceDocument document = new WorkspaceDocument(UUID.randomUUID(), request, UtcTime.now());
        return WorkspaceDataResponse.DocumentResponse.from(documentRepository.save(document));
    }

    @Transactional
    public WorkspaceDataResponse.DocumentResponse updateDocument(UUID id, WorkspaceDocumentRequest request) {
        validateDocument(request);
        validateFolder(request.folderId());
        WorkspaceDocument document = findDocument(id);
        document.update(request, UtcTime.now());
        return WorkspaceDataResponse.DocumentResponse.from(document);
    }

    @Transactional
    public void deleteDocument(UUID id) {
        documentRepository.delete(findDocument(id));
    }

    @Transactional
    public WorkspaceDataResponse.FolderResponse createFolder(WorkspaceFolderRequest request) {
        if (request.parentId() != null && !folderRepository.existsById(request.parentId())) {
            throw new ResourceNotFoundException("Workspace folder", request.parentId());
        }
        WorkspaceFolder folder = new WorkspaceFolder(UUID.randomUUID(), request.name(), request.parentId());
        return WorkspaceDataResponse.FolderResponse.from(folderRepository.save(folder));
    }

    @Transactional
    public void deleteFolder(UUID id) {
        if (!folderRepository.existsById(id)) {
            throw new ResourceNotFoundException("Workspace folder", id);
        }
        if (documentRepository.existsByFolderId(id) || folderRepository.existsByParentId(id)) {
            throw new ConflictException("Cannot delete a folder that still contains documents or folders");
        }
        folderRepository.deleteById(id);
    }

    @Transactional
    public WorkspaceDataResponse.ResourceResponse createResource(WorkspaceResourceRequest request) {
        validateResourceUrl(request.url());
        WorkspaceResource resource = new WorkspaceResource(UUID.randomUUID(), request, UtcTime.now());
        return WorkspaceDataResponse.ResourceResponse.from(resourceRepository.save(resource));
    }

    @Transactional
    public void deleteResource(UUID id) {
        WorkspaceResource resource = resourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Workspace resource", id));
        resourceRepository.delete(resource);
    }

    private WorkspaceDocument findDocument(UUID id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Workspace document", id));
    }

    private void validateDocument(WorkspaceDocumentRequest request) {
        if (!DOCUMENT_TYPES.contains(request.type())) {
            throw new IllegalArgumentException("Unsupported workspace document type");
        }
        if (!DOCUMENT_STATUSES.contains(request.status())) {
            throw new IllegalArgumentException("Unsupported workspace document status");
        }
    }

    private void validateFolder(UUID folderId) {
        if (folderId != null && !folderRepository.existsById(folderId)) {
            throw new ResourceNotFoundException("Workspace folder", folderId);
        }
    }

    private void validateResourceUrl(String value) {
        try {
            URI uri = URI.create(value.trim());
            String scheme = uri.getScheme();
            if (uri.getHost() == null || scheme == null ||
                    !(scheme.toLowerCase(Locale.ROOT).equals("http") || scheme.toLowerCase(Locale.ROOT).equals("https"))) {
                throw new IllegalArgumentException("Resource URL must be an absolute HTTP or HTTPS URL");
            }
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Resource URL must be an absolute HTTP or HTTPS URL", exception);
        }
    }
}
