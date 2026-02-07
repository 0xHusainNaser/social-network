PRAGMA foreign_keys = ON;

CREATE TABLE
  IF NOT EXISTS blocks (
    blocker_id INTEGER NOT NULL,
    blocked_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime ('now')),
    PRIMARY KEY (blocker_id, blocked_id),
    FOREIGN KEY (blocker_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (blocked_id) REFERENCES users (user_id) ON DELETE CASCADE,
    -- prevent following yourself
    CHECK (blocker_id <> blocked_id)
  );

CREATE INDEX IF NOT EXISTS idx_follows_followed_id ON follows (blocked_id);

CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows (blocker_id);