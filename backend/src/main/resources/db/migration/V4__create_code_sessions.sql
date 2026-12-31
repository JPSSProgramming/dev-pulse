CREATE TABLE code_sessions (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    language VARCHAR(24) NOT NULL,
    source TEXT NOT NULL,
    active_file_path VARCHAR(1024),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE code_project_files (
    session_id UUID NOT NULL REFERENCES code_sessions(id) ON DELETE CASCADE,
    file_order INTEGER NOT NULL,
    path VARCHAR(1024) NOT NULL,
    content TEXT NOT NULL,
    PRIMARY KEY (session_id, file_order)
);

CREATE INDEX idx_code_sessions_updated_at ON code_sessions(updated_at);
