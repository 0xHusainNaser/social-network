PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS group_notifications (
    notification_id TEXT PRIMARY KEY DEFAULT (
        lower(
            substr(hex(randomblob(16)),1,8) || '-' ||
            substr(hex(randomblob(16)),9,4) || '-' ||
            substr(hex(randomblob(16)),13,4) || '-' ||
            substr(hex(randomblob(16)),17,4) || '-' ||
            substr(hex(randomblob(16)),21)
        )
    ),
    receiver_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    group_id INTEGER NOT NULL,
    action TEXT NOT NULL CHECK (action IN ('request', 'invite')),
    is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (receiver_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (group_id) REFERENCES groups (group_id) ON DELETE CASCADE,
    CHECK (receiver_id <> sender_id),
    UNIQUE (sender_id, receiver_id, group_id, action)
);

CREATE INDEX IF NOT EXISTS idx_group_notifications_receiver_time
ON group_notifications (receiver_id, created_at);

CREATE INDEX IF NOT EXISTS idx_group_notifications_sender_id
ON group_notifications (sender_id);

CREATE INDEX IF NOT EXISTS idx_group_notifications_group_id
ON group_notifications (group_id);
