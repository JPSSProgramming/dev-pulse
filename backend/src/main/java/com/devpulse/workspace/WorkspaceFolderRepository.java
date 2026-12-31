package com.devpulse.workspace;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkspaceFolderRepository extends JpaRepository<WorkspaceFolder, UUID> {

    List<WorkspaceFolder> findAllByOrderByNameAsc();

    boolean existsByParentId(UUID parentId);
}
