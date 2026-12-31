package com.devpulse.code;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CodeSessionRepository extends JpaRepository<CodeSession, UUID> {

    List<CodeSession> findAllByOrderByUpdatedAtDesc();
}
