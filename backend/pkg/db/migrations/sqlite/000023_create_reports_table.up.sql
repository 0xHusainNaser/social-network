PRAGMA foreign_keys = ON;

CREATE TABLE
    IF NOT EXISTS reports (
        report_id INTEGER PRIMARY KEY AUTOINCREMENT, 
        content TEXT NOT NULL, -- something like (INFO, WARN, ERROR, CRITICAL)?
        object_id INTEGER NOT NULL,
        object_type TEXT NOT NULL, -- post | comment | user
        reporter_id INTEGER NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (reporter_id) REFERENCES users (user_id) ON DELETE CASCADE
    );
