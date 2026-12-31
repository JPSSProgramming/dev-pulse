package com.devpulse.snippets;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CodeSnippetRepository extends JpaRepository<CodeSnippet, UUID> {
    List<CodeSnippet> findAllByOrderByUpdatedAtDesc();
}
