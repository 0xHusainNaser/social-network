PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS event_interactions (
  interaction_id  INTEGER PRIMARY KEY AUTOINCREMENT,

  user_id         INTEGER NOT NULL,
  event_id        INTEGER NOT NULL,

  interaction     TEXT    NOT NULL
                  CHECK (interaction IN ('going', 'interested', 'not_going')),

  created_at      TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (user_id)  REFERENCES users(user_id)   ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE,

  UNIQUE (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_event_interactions_event_id ON event_interactions(event_id);
CREATE INDEX IF NOT EXISTS idx_event_interactions_user_id  ON event_interactions(user_id);
