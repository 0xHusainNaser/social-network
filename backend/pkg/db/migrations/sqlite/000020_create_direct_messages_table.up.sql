PRAGMA foreign_keys = ON;

CREATE TABLE
  IF NOT EXISTS direct_messages (
    message_id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender_id INTEGER NOT NULL,
    receiver_id INTEGER NOT NULL,
    body TEXT NOT NULL CHECK (length(trim(body)) > 0),
    image TEXT, -- URL/path (or use BLOB if storing bytes)
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (sender_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users (user_id) ON DELETE CASCADE,
    CHECK (sender_id != receiver_id)
  );

-- Fetch conversation between two users ordered by time
CREATE INDEX IF NOT EXISTS idx_direct_messages_users_time
ON direct_messages (
  sender_id,
  receiver_id,
  created_at
);

-- Useful for inbox-style queries (messages received by a user)
CREATE INDEX IF NOT EXISTS idx_direct_messages_receiver_time
ON direct_messages (
  receiver_id,
  created_at
);
