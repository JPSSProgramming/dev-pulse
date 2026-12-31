CREATE TABLE ai_chats (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    pinned BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE ai_chat_messages (
    id UUID PRIMARY KEY,
    chat_id UUID NOT NULL REFERENCES ai_chats(id) ON DELETE CASCADE,
    role VARCHAR(16) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_ai_chats_updated_at ON ai_chats(updated_at);
CREATE INDEX idx_ai_chat_messages_chat_created ON ai_chat_messages(chat_id, created_at);
