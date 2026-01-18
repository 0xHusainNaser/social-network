PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS groups (
  group_id     INTEGER PRIMARY KEY AUTOINCREMENT,

  owner_id     INTEGER NOT NULL,

  title        TEXT    NOT NULL,
  description  TEXT    NOT NULL,

  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (owner_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_groups_owner_id ON groups(owner_id);
