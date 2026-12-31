CREATE TABLE workspace_folders (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    parent_id UUID REFERENCES workspace_folders(id) ON DELETE SET NULL
);

CREATE TABLE workspace_documents (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    type VARCHAR(40) NOT NULL,
    status VARCHAR(24) NOT NULL,
    content TEXT NOT NULL,
    folder_id UUID REFERENCES workspace_folders(id) ON DELETE SET NULL,
    favorite_flag BOOLEAN NOT NULL,
    archived BOOLEAN NOT NULL,
    deleted BOOLEAN NOT NULL,
    project VARCHAR(200),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE workspace_document_tags (
    document_id UUID NOT NULL REFERENCES workspace_documents(id) ON DELETE CASCADE,
    tag_order INTEGER NOT NULL,
    tag_value VARCHAR(80) NOT NULL,
    PRIMARY KEY (document_id, tag_order)
);

CREATE TABLE workspace_resources (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    url VARCHAR(2048) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(80) NOT NULL,
    favorite_flag BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE workspace_resource_tags (
    resource_id UUID NOT NULL REFERENCES workspace_resources(id) ON DELETE CASCADE,
    tag_order INTEGER NOT NULL,
    tag_value VARCHAR(80) NOT NULL,
    PRIMARY KEY (resource_id, tag_order)
);

CREATE INDEX idx_workspace_documents_updated_at ON workspace_documents(updated_at);
