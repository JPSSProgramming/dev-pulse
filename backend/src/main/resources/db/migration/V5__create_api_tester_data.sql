CREATE TABLE api_saved_requests (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    method VARCHAR(8) NOT NULL,
    url VARCHAR(4096) NOT NULL,
    query_text TEXT NOT NULL,
    headers_text TEXT NOT NULL,
    body_text TEXT NOT NULL,
    body_type VARCHAR(16) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE api_request_history (
    id UUID PRIMARY KEY,
    method VARCHAR(8) NOT NULL,
    url VARCHAR(4096) NOT NULL,
    status INTEGER,
    duration_ms BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_api_saved_requests_created_at ON api_saved_requests(created_at);
CREATE INDEX idx_api_request_history_created_at ON api_request_history(created_at);
