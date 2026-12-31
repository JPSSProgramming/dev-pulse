CREATE TABLE focus_tasks (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    planned_minutes INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE TABLE focus_sessions (
    id UUID PRIMARY KEY,
    task_id UUID,
    task_title VARCHAR(200) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    running_since TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    accumulated_ms BIGINT NOT NULL,
    duration_ms BIGINT NOT NULL,
    paused BOOLEAN NOT NULL
);

CREATE TABLE focus_settings (
    id INTEGER PRIMARY KEY,
    daily_goal_minutes INTEGER NOT NULL
);

INSERT INTO focus_settings (id, daily_goal_minutes) VALUES (1, 120);
CREATE INDEX idx_focus_sessions_started_at ON focus_sessions(started_at);
