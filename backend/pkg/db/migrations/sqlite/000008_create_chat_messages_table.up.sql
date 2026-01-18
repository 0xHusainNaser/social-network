PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS chat_messages (
  message_id   INTEGER PRIMARY KEY AUTOINCREMENT,

  group_id     INTEGER NOT NULL,
  user_id      INTEGER NOT NULL,

  body         TEXT NOT NULL CHECK (length(trim(body)) > 0),
  image        TEXT,   -- URL/path (or use BLOB if storing bytes)

  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)  REFERENCES users(user_id)  ON DELETE CASCADE
);

-- Most important index for chat:
-- fetch latest messages in a group quickly
CREATE INDEX IF NOT EXISTS idx_chat_messages_group_time
ON chat_messages(group_id, created_at);

-- Useful for moderation / user history
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id
ON chat_messages(user_id);
