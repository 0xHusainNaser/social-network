PRAGMA foreign_keys = ON;

CREATE TABLE
    IF NOT EXISTS logs (
        log_id INTEGER PRIMARY KEY AUTOINCREMENT, 
        level TEXT, -- something like (INFO, WARN, ERROR, CRITICAL)?
        user_id INTEGER,
        method TEXT,
        url TEXT,
        headers TEXT,
        body TEXT,
        response TEXT,
        note TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users (user_id)
    );

CREATE INDEX IF NOT EXISTS idx_logs_created_at
ON logs (created_at);

CREATE INDEX IF NOT EXISTS idx_logs_level
ON logs (level);

CREATE INDEX IF NOT EXISTS idx_logs_user_id
ON logs (user_id);

CREATE INDEX IF NOT EXISTS idx_logs_method_url
ON logs (method, url);