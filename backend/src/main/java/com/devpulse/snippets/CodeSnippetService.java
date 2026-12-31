package com.devpulse.snippets;

import com.devpulse.common.ResourceNotFoundException;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CodeSnippetService {

    private final CodeSnippetRepository repository;

    public CodeSnippetService(CodeSnippetRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CodeSnippetResponse> findAll() {
        return repository.findAllByOrderByUpdatedAtDesc().stream()
                .map(CodeSnippetResponse::from)
                .toList();
    }

    @Transactional
    public CodeSnippetResponse create(CodeSnippetRequest request) {
        return CodeSnippetResponse.from(repository.save(new CodeSnippet(UUID.randomUUID(), request)));
    }

    @Transactional
    public CodeSnippetResponse update(UUID id, CodeSnippetRequest request) {
        CodeSnippet snippet = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Code snippet", id));
        snippet.update(request);
        return CodeSnippetResponse.from(snippet);
    }

    @Transactional
    public void delete(UUID id) {
        CodeSnippet snippet = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Code snippet", id));
        repository.delete(snippet);
    }
}
