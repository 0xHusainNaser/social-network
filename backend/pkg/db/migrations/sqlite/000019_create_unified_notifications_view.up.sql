PRAGMA foreign_keys = ON;

CREATE VIEW IF NOT EXISTS unified_notifications AS
SELECT
    'follow'            AS source,
    notification_id,
    receiver_id,
    sender_id,
    NULL                AS object_id,
    NULL                AS action,
    is_read,
    created_at
FROM follows_notifications

UNION ALL

SELECT
    'group'             AS source,
    notification_id,
    receiver_id,
    sender_id,
    group_id            AS object_id,
    action,
    is_read,
    created_at
FROM group_notifications

UNION ALL

SELECT
    'event'             AS source,
    notification_id,
    receiver_id,
    sender_id,
    event_id            AS object_id,
    NULL                AS action,
    is_read,
    created_at
FROM event_notifications;
