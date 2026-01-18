PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS group_members (
  group_id   INTEGER NOT NULL,
  user_id    INTEGER NOT NULL,
  role       TEXT    NOT NULL DEFAULT 'member'
             CHECK (role IN ('owner', 'admin', 'member')),
  joined_at  TEXT    NOT NULL DEFAULT (datetime('now')),

  PRIMARY KEY (group_id, user_id),

  FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)  REFERENCES users(user_id)  ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);
