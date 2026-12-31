package com.devpulse.api;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApiRequestHistoryRepository extends JpaRepository<ApiRequestHistory, UUID> {

    List<ApiRequestHistory> findAllByOrderByCreatedAtDesc();
}
