PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS notifications (
  notification_id  INTEGER PRIMARY KEY AUTOINCREMENT,

  notified_id      INTEGER NOT NULL, -- receiver
  notifier_id      INTEGER NOT NULL, -- actor

  object_id        INTEGER NOT NULL, -- related entity id (post/comment/follow/etc)
  type             TEXT    NOT NULL, -- e.g. 'post_like', 'post_comment', 'follow_request', 'group_invite', 'event'

  brief            TEXT    NOT NULL,

  is_read          INTEGER NOT NULL DEFAULT 0 CHECK (is_read IN (0, 1)),
  created_at       TEXT    NOT NULL DEFAULT (datetime('now')),

  FOREIGN KEY (notified_id) REFERENCES users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (notifier_id) REFERENCES users(user_id) ON DELETE CASCADE,

  CHECK (notified_id <> notifier_id)
);

CREATE INDEX IF NOT EXISTS idx_notifications_notified_time
ON notifications(notified_id, created_at);

CREATE INDEX IF NOT EXISTS idx_notifications_notifier_id
ON notifications(notifier_id);

CREATE INDEX IF NOT EXISTS idx_notifications_type_object
ON notifications(type, object_id);
