PRAGMA foreign_keys = ON;

CREATE TABLE
    IF NOT EXISTS bans (
        banned_email TEXT NOT NULL,
        banner_id INTEGER NOT NULL,
        reason TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime ('now')),
        PRIMARY KEY (banned_email),
        FOREIGN KEY (banner_id) REFERENCES users (user_id) ON DELETE CASCADE
    );

CREATE INDEX IF NOT EXISTS idx_bans_banner_id ON bans (banner_id);