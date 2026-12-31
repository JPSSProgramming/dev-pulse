package com.devpulse.chat;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai/chats")
public class AiChatController {

    private final AiChatService service;

    public AiChatController(AiChatService service) {
        this.service = service;
    }

    @GetMapping
    public List<AiChatResponse> findAll() {
        return service.findAll();
    }

    @PostMapping
    public ResponseEntity<AiChatResponse> create(@Valid @RequestBody AiChatRequest request) {
        AiChatResponse chat = service.create(request);
        return ResponseEntity.created(URI.create("/api/ai/chats/" + chat.id())).body(chat);
    }

    @PatchMapping("/{id}/title")
    public AiChatResponse rename(
            @PathVariable UUID id,
            @Valid @RequestBody AiChatRequest.RenameRequest request
    ) {
        return service.rename(id, request);
    }

    @PutMapping("/{id}/pin")
    public AiChatResponse setPinned(
            @PathVariable UUID id,
            @Valid @RequestBody AiChatRequest.PinRequest request
    ) {
        return service.setPinned(id, request);
    }

    @PostMapping("/{id}/messages")
    public ResponseEntity<AiChatResponse.MessageResponse> appendMessage(
            @PathVariable UUID id,
            @Valid @RequestBody AiChatRequest.MessageRequest request
    ) {
        return ResponseEntity.ok(service.appendMessage(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
