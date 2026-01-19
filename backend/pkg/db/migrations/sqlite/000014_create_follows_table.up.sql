PRAGMA foreign_keys = ON;

CREATE TABLE
  IF NOT EXISTS follows (
    follower_id INTEGER NOT NULL,
    followed_id INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime ('now')),
    PRIMARY KEY (follower_id, followed_id),
    FOREIGN KEY (follower_id) REFERENCES users (user_id) ON DELETE CASCADE,
    FOREIGN KEY (followed_id) REFERENCES users (user_id) ON DELETE CASCADE,
    -- prevent following yourself
    CHECK (follower_id <> followed_id)
  );

CREATE INDEX IF NOT EXISTS idx_follows_followed_id ON follows (followed_id);

CREATE INDEX IF NOT EXISTS idx_follows_follower_id ON follows (follower_id);