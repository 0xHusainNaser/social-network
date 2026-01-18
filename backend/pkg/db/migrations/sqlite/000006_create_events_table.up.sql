PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS events (
  event_id      INTEGER PRIMARY KEY AUTOINCREMENT,

  user_id       INTEGER NOT NULL,
  group_id      INTEGER NOT NULL,

  description   TEXT    NOT NULL,

  event_time    TEXT    NOT NULL
                CHECK (datetime(event_time) > datetime('now', '+1 minute')),
                
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (user_id)  REFERENCES users(user_id)   ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES groups(group_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_events_group_id   ON events(group_id);
CREATE INDEX IF NOT EXISTS idx_events_user_id    ON events(user_id);
CREATE INDEX IF NOT EXISTS idx_events_event_time ON events(event_time);
