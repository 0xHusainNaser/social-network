package queries

import (
	"errors"
	"fmt"
	"slices"
	"social-network/pkg/global"
)

func GetNotificationsBySender(senderID int) ([]global.Notification, error) {
	query := `
		SELECT
			source,
			notification_id,
			receiver_id,
			sender_id,
			COALESCE(object_id, 0) AS object_id,   -- use 0 if NULL
			COALESCE(action, '') AS action,        -- use empty string if NULL
			is_read,
			created_at
		FROM unified_notifications
		WHERE sender_id = ?
		ORDER BY datetime(created_at) DESC;
	`
	rows, err := global.DB.Query(query, senderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := make([]global.Notification, 0)
	for rows.Next() {
		var isRead int
		var item global.Notification
		err := rows.Scan(&item.ObjectType, &item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, &isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		if isRead == 1 {
			item.IsRead = true
		}
		list = append(list, item)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return list, nil
}

func GetNotificationsByReceiver(receiverID int) ([]global.Notification, error) {
	query := `
		SELECT
			source,
			notification_id,
			receiver_id,
			sender_id,
			COALESCE(object_id, 0) AS object_id,   -- use 0 if NULL
			COALESCE(action, '') AS action,        -- use empty string if NULL
			is_read,
			created_at
		FROM unified_notifications
		WHERE receiver_id = ?
		ORDER BY datetime(created_at) DESC;
	`
	rows, err := global.DB.Query(query, receiverID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := make([]global.Notification, 0)
	for rows.Next() {
		var isRead int
		var item global.Notification
		err := rows.Scan(&item.ObjectType, &item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, &isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		if isRead == 1 {
			item.IsRead = true
		}
		list = append(list, item)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return list, nil
}

func GetNotification(notificationID string) (global.Notification, error) {
	query := `
		SELECT
			source,
			notification_id,
			receiver_id,
			sender_id,
			COALESCE(object_id, 0) AS object_id,   -- use 0 if NULL
			COALESCE(action, '') AS action,        -- use empty string if NULL
			is_read,
			created_at
		FROM unified_notifications
		WHERE notification_id = ?
	`
	var isRead int
	var item global.Notification
	err := global.DB.QueryRow(query, notificationID).Scan(&item.ObjectType, &item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, &isRead, &item.TimeStamp)
	if isRead == 1 {
		item.IsRead = true
	}
	if err != nil {
		return global.Notification{}, err
	}

	return item, nil
}

func SetNotificationRead(notificationID string) error {
	err1 := SetFollowNotificationRead(notificationID)
	err2 := SetGroupNotificationRead(notificationID)
	err3 := SetEventNotificationRead(notificationID)
	if err1 != nil && err2 != nil && err3 != nil {
		return errors.New(err1.Error() + " - " + err2.Error() + " - " + err3.Error())
	}
	return nil
}

func SetReceivedNotificationRead(receiverID int) error {
	err1 := SetReceivedFollowNotificationsRead(receiverID)
	err2 := SetReceivedGroupNotificationsRead(receiverID)
	err3 := SetReceivedEventNotificationsRead(receiverID)
	if err1 != nil || err2 != nil || err3 != nil {
		return errors.New(err1.Error() + " - " + err2.Error() + " - " + err3.Error())
	}
	return nil
}

func DeleteNotification(notificationID string) error {
	err1 := DeleteFollowNotification(notificationID)
	err2 := DeleteGroupNotification(notificationID)
	err3 := DeleteEventNotification(notificationID)
	if err1 != nil && err2 != nil && err3 != nil {
		return errors.New(err1.Error() + " - " + err2.Error() + " - " + err3.Error())
	}
	return nil
}

func DeleteNotificationTx(tx global.Tx, notificationID string) error {
	err1 := DeleteFollowNotificationTx(tx, notificationID)
	err2 := DeleteGroupNotificationTx(tx, notificationID)
	err3 := DeleteEventNotificationTx(tx, notificationID)
	if err1 != nil && err2 != nil && err3 != nil {
		return errors.New(err1.Error() + " - " + err2.Error() + " - " + err3.Error())
	}
	return nil
}

// Deprecated: the notifications table is no longer in use.
// Use Set[Follow | Event | Group]Notification instead
func SetNotification(sender, receiver, objectID int, objType, brief string) error {
	query := `
		INSERT INTO notifications
		(notifier_id, notified_id, object_id, type, brief)
		VALUES (?, ?, ?, ?, ?)
	`

	_, err := global.DB.Exec(query, sender, receiver, objectID, objType, brief)
	return err
}

// Deprecated: the notifications table is no longer in use.
func DeleteReceivedNotifications(receivedID int) error {
	query := `
		DELETE FROM notifications
		WHERE notified_id = ?
	`

	_, err := global.DB.Exec(query, receivedID)
	return err
}

// map[sent | received][]global.Notification
func GetNotificationByGroup(userID, groupID int, kind string) ([]global.Notification, error) {
	kinds := []string{"sender", "receiver"}
	if !slices.Contains(kinds, kind) {
		return nil, errors.New("Invalid kind, must be \"sender\" or \"receiver\" ")
	}
	kind = kind + "_id"
	query := fmt.Sprintf(`
		SELECT
			source,
			notification_id,
			receiver_id,
			sender_id,
			COALESCE(object_id, 0) AS object_id,   -- use 0 if NULL
			COALESCE(action, '') AS action,        -- use empty string if NULL
			is_read,
			created_at
		FROM unified_notifications
		WHERE source = "group" AND object_id = ? AND %s = ? 
		ORDER BY datetime(created_at) DESC;
	`, kind)
	rows, err := global.DB.Query(query, groupID, userID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := make([]global.Notification, 0)
	for rows.Next() {
		var isRead int
		var item global.Notification
		err := rows.Scan(&item.ObjectType, &item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, &isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		if isRead == 1 {
			item.IsRead = true
		}
		list = append(list, item)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return list, nil
}
