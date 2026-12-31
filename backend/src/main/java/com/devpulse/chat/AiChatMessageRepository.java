package com.devpulse.chat;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AiChatMessageRepository extends JpaRepository<AiChatMessage, UUID> {

    @Query("select message from AiChatMessage message where message.chat.id = :chatId order by message.createdAt asc")
    List<AiChatMessage> findMessages(@Param("chatId") UUID chatId);

    @Query("select message from AiChatMessage message where message.chat.id in :chatIds order by message.createdAt asc")
    List<AiChatMessage> findAllMessages(@Param("chatIds") List<UUID> chatIds);
}
