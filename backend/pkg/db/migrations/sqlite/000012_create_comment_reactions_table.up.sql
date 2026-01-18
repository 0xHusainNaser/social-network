PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS comment_reactions (
  comment_id  INTEGER NOT NULL,
  user_id     INTEGER NOT NULL,

  reaction    INTEGER NOT NULL CHECK (reaction IN (1, 2)), -- 1=like, 2=dislike
  created_at  TEXT    NOT NULL DEFAULT (datetime('now')),

  PRIMARY KEY (comment_id, user_id),

  FOREIGN KEY (comment_id) REFERENCES post_comments(comment_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)    REFERENCES users(user_id)          ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_comment_reactions_user_id
ON comment_reactions(user_id);
