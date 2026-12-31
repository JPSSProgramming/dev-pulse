package com.devpulse.chat;

import com.devpulse.common.ResourceNotFoundException;
import com.devpulse.common.UtcTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AiChatService {

    private final AiChatRepository chatRepository;
    private final AiChatMessageRepository messageRepository;

    public AiChatService(AiChatRepository chatRepository, AiChatMessageRepository messageRepository) {
        this.chatRepository = chatRepository;
        this.messageRepository = messageRepository;
    }

    @Transactional(readOnly = true)
    public List<AiChatResponse> findAll() {
        List<AiChat> chats = chatRepository.findAllByOrderByPinnedDescUpdatedAtDesc();
        if (chats.isEmpty()) return List.of();
        List<UUID> ids = chats.stream().map(AiChat::getId).toList();
        Map<UUID, List<AiChatMessage>> messagesByChat = messageRepository.findAllMessages(ids).stream()
                .collect(Collectors.groupingBy(AiChatMessage::chatId));
        return chats.stream()
                .map(chat -> AiChatResponse.from(chat, messagesByChat.getOrDefault(chat.getId(), List.of())))
                .toList();
    }

    @Transactional
    public AiChatResponse create(AiChatRequest request) {
        AiChat chat = chatRepository.save(new AiChat(UUID.randomUUID(), request.title(), UtcTime.now()));
        return AiChatResponse.from(chat, List.of());
    }

    @Transactional
    public AiChatResponse rename(UUID id, AiChatRequest.RenameRequest request) {
        AiChat chat = findChat(id);
        chat.rename(request.title(), UtcTime.now());
        return AiChatResponse.from(chat, messageRepository.findMessages(id));
    }

    @Transactional
    public AiChatResponse setPinned(UUID id, AiChatRequest.PinRequest request) {
        AiChat chat = findChat(id);
        chat.setPinned(request.pinned(), UtcTime.now());
        return AiChatResponse.from(chat, messageRepository.findMessages(id));
    }

    @Transactional
    public AiChatResponse.MessageResponse appendMessage(UUID id, AiChatRequest.MessageRequest request) {
        AiChat chat = findChat(id);
        var now = UtcTime.now();
        AiChatMessage message = messageRepository.save(new AiChatMessage(
                UUID.randomUUID(),
                chat,
                request.role(),
                request.content(),
                now
        ));
        chat.touch(now);
        return message.toResponse();
    }

    @Transactional
    public void delete(UUID id) {
        chatRepository.delete(findChat(id));
    }

    private AiChat findChat(UUID id) {
        return chatRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AI chat", id));
    }

}
