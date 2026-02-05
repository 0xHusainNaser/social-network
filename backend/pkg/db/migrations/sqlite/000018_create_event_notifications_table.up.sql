PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS event_notifications (
    notification_id TEXT PRIMARY KEY DEFAULT (
        lower(
            substr(hex(randomblob(16)),1,8) || '-' ||
            substr(hex(randomblob(16)),9,4) || '-' ||
            substr(hex(randomblob(16)),13,4) || '-' ||
            substr(hex(randomblob(16)),17,4) || '-' ||
            substr(hex(randomblob(16)),21)
        )
    ),
    receiver_id INTEGER NOT NULL, -- user receiving the notification
    sender_id INTEGER NOT NULL,   -- user who triggered the notification
    event_id INTEGER NOT NULL,    -- related event
    is_read INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (receiver_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events (event_id) ON DELETE CASCADE,
    CHECK (receiver_id <> sender_id),
    UNIQUE (sender_id, receiver_id, event_id)
);

CREATE INDEX IF NOT EXISTS idx_event_notifications_receiver_time
ON event_notifications (receiver_id, created_at);

CREATE INDEX IF NOT EXISTS idx_event_notifications_sender_id
ON event_notifications (sender_id);

CREATE INDEX IF NOT EXISTS idx_event_notifications_event_id
ON event_notifications (event_id);
