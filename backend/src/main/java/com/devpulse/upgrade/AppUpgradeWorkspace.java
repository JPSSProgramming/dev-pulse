package com.devpulse.upgrade;

import com.devpulse.common.UtcTime;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "app_upgrade_workspace")
public class AppUpgradeWorkspace {

    private static final int SINGLETON_ID = 1;

    @Id
    private Integer id;

    @Column(nullable = false, columnDefinition = "text")
    private String payload;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AppUpgradeWorkspace() {
    }

    AppUpgradeWorkspace(AppUpgradeData data, ObjectMapper mapper) {
        id = SINGLETON_ID;
        replace(data, mapper);
    }

    void replace(AppUpgradeData data, ObjectMapper mapper) {
        try {
            payload = mapper.writeValueAsString(data);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize App Upgrade workspace", exception);
        }
        updatedAt = UtcTime.now();
    }

    AppUpgradeData toData(ObjectMapper mapper) {
        try {
            return mapper.readValue(payload, AppUpgradeData.class);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not restore App Upgrade workspace", exception);
        }
    }
}
