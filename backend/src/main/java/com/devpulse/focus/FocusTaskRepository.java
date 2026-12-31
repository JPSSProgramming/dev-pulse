package com.devpulse.focus;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FocusTaskRepository extends JpaRepository<FocusTask, UUID> {

    List<FocusTask> findAllByOrderByCreatedAtDesc();
}
