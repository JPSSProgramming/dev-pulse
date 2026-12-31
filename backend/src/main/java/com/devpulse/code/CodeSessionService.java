package com.devpulse.code;

import com.devpulse.common.ResourceNotFoundException;
import com.devpulse.common.UtcTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CodeSessionService {

    private static final Set<String> SUPPORTED_LANGUAGES = Set.of(
            "javascript", "typescript", "python", "java", "sql", "html", "css"
    );

    private final CodeSessionRepository repository;

    public CodeSessionService(CodeSessionRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CodeSessionResponse> findAll() {
        return repository.findAllByOrderByUpdatedAtDesc().stream()
                .map(CodeSessionResponse::from)
                .toList();
    }

    @Transactional
    public CodeSessionResponse create(CodeSessionRequest request) {
        validateLanguage(request.language());
        return CodeSessionResponse.from(repository.save(
                new CodeSession(UUID.randomUUID(), request, UtcTime.now())
        ));
    }

    @Transactional
    public CodeSessionResponse update(UUID id, CodeSessionRequest request) {
        validateLanguage(request.language());
        CodeSession session = findEntity(id);
        session.update(request, UtcTime.now());
        return CodeSessionResponse.from(session);
    }

    @Transactional
    public void delete(UUID id) {
        repository.delete(findEntity(id));
    }

    private CodeSession findEntity(UUID id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Code session", id));
    }

    private void validateLanguage(String language) {
        if (!SUPPORTED_LANGUAGES.contains(language)) {
            throw new IllegalArgumentException("Unsupported code session language");
        }
    }
}
