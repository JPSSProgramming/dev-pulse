package com.devpulse.snippets;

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
@RequestMapping("/api/snippets")
public class CodeSnippetController {

    private final CodeSnippetService service;

    public CodeSnippetController(CodeSnippetService service) {
        this.service = service;
    }

    @GetMapping
    public List<CodeSnippetResponse> findAll() {
        return service.findAll();
    }

    @PostMapping
    public ResponseEntity<CodeSnippetResponse> create(@Valid @RequestBody CodeSnippetRequest request) {
        CodeSnippetResponse snippet = service.create(request);
        return ResponseEntity.created(URI.create("/api/snippets/" + snippet.id())).body(snippet);
    }

    @PutMapping("/{id}")
    public CodeSnippetResponse update(
            @PathVariable UUID id,
            @Valid @RequestBody CodeSnippetRequest request
    ) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
