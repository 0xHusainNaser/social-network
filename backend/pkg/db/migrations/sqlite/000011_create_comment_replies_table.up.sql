PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS comment_replies (
  reply_id    INTEGER PRIMARY KEY AUTOINCREMENT,

  comment_id  INTEGER NOT NULL, -- the comment being replied to
  user_id     INTEGER NOT NULL, -- who replied

  body        TEXT    NOT NULL CHECK (length(trim(body)) > 0),
  image       TEXT,

  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (comment_id) REFERENCES post_comments(comment_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)    REFERENCES users(user_id)          ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_comment_replies_comment_time
ON comment_replies(comment_id, created_at);

CREATE INDEX IF NOT EXISTS idx_comment_replies_user_id
ON comment_replies(user_id);
