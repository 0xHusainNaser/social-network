package queries

import (
	"social-network/pkg/global"
)

func GetNotification(notificationID int) (global.Notification, error) {
	query := `
		SELECT * 
		FROM notifications
		WHERE notification_id = ?
	`
	var item global.Notification
	err := global.DB.QueryRow(query, notificationID).Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.ObjectType, &item.Brief, &item.IsRead, &item.TimeStamp)
	if err != nil {
		return global.Notification{}, err
	}

	return item, nil
}

func GetNotificationBySender(sender int) ([]global.Notification, error) {
	query := `
		SELECT notification_id, notified_id, notifier_id, object_id, type,
		brief, is_read, created_at
		FROM notifications
		WHERE notifier_id = ?
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, sender)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := make([]global.Notification, 0)
	for rows.Next() {
		var item global.Notification
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.ObjectType, &item.Brief, &item.IsRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		list = append(list, item)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return list, nil
}

func GetNotificationByReceiver(receiver int) ([]global.Notification, error) {
	query := `
		SELECT notification_id, notified_id, notifier_id, object_id, type,
		brief, is_read, created_at
		FROM notifications
		WHERE notified_id = ?
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, receiver)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := make([]global.Notification, 0)
	for rows.Next() {
		var item global.Notification
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.ObjectType, &item.Brief, &item.IsRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		list = append(list, item)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return list, nil
}

func SetNotification(sender, receiver, objectID int, objType, brief string) error {
	query := `
		INSERT INTO notifications
		(notified_id, notifier_id, object_id, type, brief)
		VALUES (?, ?, ?, ?, ?)
	`

	_, err := global.DB.Exec(query, sender, receiver, objectID, objType, brief)
	return err
}

func SetNotificationRead(notificationID int) error {
	query := `
		UPDATE notifications
		SET is_read = 1
		WHERE notification_id = ?
	`
	_, err := global.DB.Exec(query, notificationID)
	return err
}

func SetReceivedNotificationRead(receivedID int) error {
	query := `
		UPDATE notifications
		SET is_read = 1
		WHERE notified_id = ?
	`
	_, err := global.DB.Exec(query, receivedID)
	return err
}

func DeleteNotification(notificationID int) error {
	query := `
		DELETE FROM notifications
		WHERE notification_id = ?
	`

	_, err := global.DB.Exec(query, notificationID)
	return err
}

// func DeleteReceivedNotifications(receivedID int) error {
// 	query := `
// 		DELETE FROM notifications
// 		WHERE notified_id = ?
// 	`

// 	_, err := global.DB.Exec(query, receivedID)
// 	return err
// }
