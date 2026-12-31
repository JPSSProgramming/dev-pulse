package com.devpulse.workspace;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WorkspaceResourceRepository extends JpaRepository<WorkspaceResource, UUID> {

    List<WorkspaceResource> findAllByOrderByCreatedAtDesc();
}
