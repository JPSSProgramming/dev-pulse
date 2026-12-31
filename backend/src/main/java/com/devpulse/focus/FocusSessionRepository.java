package com.devpulse.focus;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FocusSessionRepository extends JpaRepository<FocusSession, UUID> {

    List<FocusSession> findAllByEndedAtIsNotNullOrderByStartedAtDesc();

    Optional<FocusSession> findFirstByEndedAtIsNullOrderByStartedAtDesc();
}
