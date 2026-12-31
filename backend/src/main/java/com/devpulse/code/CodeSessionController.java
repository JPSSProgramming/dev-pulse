package com.devpulse.code;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/code-sessions")
public class CodeSessionController {

    private final CodeSessionService service;

    public CodeSessionController(CodeSessionService service) {
        this.service = service;
    }

    @GetMapping
    public List<CodeSessionResponse> findAll() {
        return service.findAll();
    }

    @PostMapping
    public ResponseEntity<CodeSessionResponse> create(@Valid @RequestBody CodeSessionRequest request) {
        CodeSessionResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/code-sessions/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public CodeSessionResponse update(
            @PathVariable UUID id,
            @Valid @RequestBody CodeSessionRequest request
    ) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
