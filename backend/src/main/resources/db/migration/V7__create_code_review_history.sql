CREATE TABLE code_review_reports (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    score DOUBLE PRECISION,
    requirements_json TEXT NOT NULL,
    findings_json TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_code_review_reports_created_at ON code_review_reports(created_at);
