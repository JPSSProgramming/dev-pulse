package com.devpulse.chat;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AiChatRepository extends JpaRepository<AiChat, UUID> {

    List<AiChat> findAllByOrderByPinnedDescUpdatedAtDesc();
}
