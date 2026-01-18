PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS posts (
  post_id         INTEGER PRIMARY KEY AUTOINCREMENT,

  user_id         INTEGER NOT NULL,
  group_id        INTEGER, -- optional (nullable)

  header          TEXT    NOT NULL,
  body            TEXT,
  image           TEXT,   -- URL/path

  privacy_level   INTEGER NOT NULL DEFAULT 0
                  CHECK (privacy_level IN (0, 1, 2)), 
                  -- 0=public, 1=private, 2=selected_users

  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (user_id)  REFERENCES users(user_id)  ON DELETE CASCADE
  FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_posts_user_id   ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_group_id  ON posts(group_id);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);
