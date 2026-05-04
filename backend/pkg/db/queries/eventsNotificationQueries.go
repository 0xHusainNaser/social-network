package queries

import (
	"social-network/pkg/global"
)

func GetEventNotification(notificationID string) (global.Notification, error) {
	query := `
		SELECT * 
		FROM event_notifications
		WHERE notification_id = ?
	`
	var item global.Notification
	var isRead int
	err := global.DB.QueryRow(query, notificationID).Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, isRead, &item.TimeStamp)
	if err != nil {
		return global.Notification{}, err
	}
	item.ObjectType = "event"
	if isRead == 1 {
		item.IsRead = true
	}
	return item, nil
}

func GetEventNotificationBySender(senderID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM event_notifications
		WHERE sender_id = ?
		ORDER BY created_at DESC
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
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "event"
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

func GetEventNotificationByReceiver(receiverID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM event_notifications
		WHERE receiver_id = ?
		ORDER BY created_at DESC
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
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "event"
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

func GetEventNotificationByEvent(eventID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM event_notifications
		WHERE event_id = ?
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, eventID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := make([]global.Notification, 0)
	for rows.Next() {
		var isRead int
		var item global.Notification
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "event"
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

func SetEventNotification(senderID, receiverID, eventID int) (string, error) {
	query := `
		INSERT INTO event_notifications
		(sender_id, receiver_id, event_id)
		VALUES (?, ?, ?)
		RETURNING notification_id
	`
	var id string
	err := global.DB.QueryRow(query, senderID, receiverID, eventID).Scan(&id)
	return id, err
}

func SetEventNotificationRead(notificationID string) error {
	query := `
		UPDATE event_notifications
		SET is_read = 1
		WHERE notification_id = ?
	`
	_, err := global.DB.Exec(query, notificationID)
	return err
}

func SetReceivedEventNotificationsRead(receiverID int) error {
	query := `
		UPDATE event_notifications
		SET is_read = 1
		WHERE receiver_id = ?
	`
	_, err := global.DB.Exec(query, receiverID)
	return err
}

func DeleteEventNotification(notificationID string) error {
	query := `
		DELETE FROM event_notifications
		WHERE notification_id = ?
	`

	_, err := global.DB.Exec(query, notificationID)
	return err
}

func DeleteEventNotificationTx(tx global.Tx, notificationID string) error {
	query := `
		DELETE FROM event_notifications
		WHERE notification_id = ?
	`

	_, err := global.DB.Exec(query, notificationID)
	return err
}
