PRAGMA foreign_keys = ON;

CREATE TABLE
  IF NOT EXISTS post_allowed_users (
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    PRIMARY KEY (post_id, user_id),
    FOREIGN KEY (post_id) REFERENCES posts (post_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users (user_id) ON DELETE CASCADE
  );

CREATE INDEX IF NOT EXISTS idx_post_allowed_users_user_id ON post_allowed_users (user_id);