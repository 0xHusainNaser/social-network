PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS post_comments (
  comment_id   INTEGER PRIMARY KEY AUTOINCREMENT,

  post_id      INTEGER NOT NULL,
  user_id      INTEGER NOT NULL,

  body         TEXT    NOT NULL CHECK (length(trim(body)) > 0),
  image        TEXT, -- optional URL/path

  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (post_id) REFERENCES posts(post_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_post_comments_post_time
ON post_comments(post_id, created_at);

CREATE INDEX IF NOT EXISTS idx_post_comments_user_id
ON post_comments(user_id);
