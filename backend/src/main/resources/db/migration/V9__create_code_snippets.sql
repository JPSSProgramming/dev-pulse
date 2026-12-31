CREATE TABLE code_snippets (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    language VARCHAR(80) NOT NULL,
    description VARCHAR(1000) NOT NULL,
    code TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_code_snippets_updated_at ON code_snippets(updated_at);
