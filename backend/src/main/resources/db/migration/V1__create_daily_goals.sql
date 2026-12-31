CREATE TABLE daily_goals (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    title_key VARCHAR(255),
    description TEXT NOT NULL,
    due_date DATE NOT NULL,
    deadline VARCHAR(32) NOT NULL,
    priority VARCHAR(16) NOT NULL,
    category VARCHAR(80) NOT NULL,
    status VARCHAR(16) NOT NULL,
    target INTEGER NOT NULL,
    current_progress INTEGER NOT NULL,
    archived BOOLEAN NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE goal_status_history (
    id UUID PRIMARY KEY,
    goal_id UUID NOT NULL REFERENCES daily_goals(id) ON DELETE CASCADE,
    status VARCHAR(16) NOT NULL,
    changed_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX idx_daily_goals_due_date ON daily_goals(due_date);
CREATE INDEX idx_goal_status_history_goal_id ON goal_status_history(goal_id);
