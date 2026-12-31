package com.devpulse.code;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class ProjectFileEntry {

    @Column(nullable = false, length = 1024)
    private String path;

    @Column(nullable = false, columnDefinition = "text")
    private String content;

    protected ProjectFileEntry() {
    }

    ProjectFileEntry(String path, String content) {
        this.path = path;
        this.content = content;
    }

    public String getPath() {
        return path;
    }

    public String getContent() {
        return content;
    }
}
