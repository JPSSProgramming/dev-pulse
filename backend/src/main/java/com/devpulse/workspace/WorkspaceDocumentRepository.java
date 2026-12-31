package com.devpulse.workspace;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkspaceDocumentRepository extends JpaRepository<WorkspaceDocument, UUID> {

    List<WorkspaceDocument> findAllByOrderByUpdatedAtDesc();

    boolean existsByFolderId(UUID folderId);
}
