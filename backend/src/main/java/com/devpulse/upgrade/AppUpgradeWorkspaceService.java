package com.devpulse.upgrade;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppUpgradeWorkspaceService {

    private static final int SINGLETON_ID = 1;
    private static final long MAX_CONTENT_BYTES = 10L * 1024 * 1024;

    private final AppUpgradeWorkspaceRepository repository;
    private final ObjectMapper objectMapper;

    public AppUpgradeWorkspaceService(
            AppUpgradeWorkspaceRepository repository,
            ObjectMapper objectMapper
    ) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional(readOnly = true)
    public AppUpgradeData getData() {
        return repository.findById(SINGLETON_ID)
                .map(state -> state.toData(objectMapper))
                .orElseGet(AppUpgradeData::empty);
    }

    @Transactional
    public AppUpgradeData save(AppUpgradeData data) {
        int snapshotBytes;
        try {
            snapshotBytes = objectMapper.writeValueAsBytes(data).length;
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to serialize App Upgrade project snapshot", exception);
        }
        if (snapshotBytes > MAX_CONTENT_BYTES) {
            throw new IllegalArgumentException("App Upgrade project snapshot exceeds 10 MiB");
        }

        AppUpgradeWorkspace workspace = repository.findById(SINGLETON_ID).orElse(null);
        if (workspace == null) {
            workspace = new AppUpgradeWorkspace(data, objectMapper);
        } else {
            workspace.replace(data, objectMapper);
        }
        repository.save(workspace);
        return workspace.toData(objectMapper);
    }

    @Transactional
    public void clear() {
        repository.deleteById(SINGLETON_ID);
    }
}
