package queries

import (
	"social-network/pkg/global"
)

func GetGroupNotification(notificationID string) (global.Notification, error) {
	query := `
		SELECT * 
		FROM group_notifications
		WHERE notification_id = ?
	`
	var item global.Notification
	var isRead int
	err := global.DB.QueryRow(query, notificationID).Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, isRead, &item.TimeStamp)
	if err != nil {
		return global.Notification{}, err
	}
	item.ObjectType = "group"
	if isRead == 1 {
		item.IsRead = true
	}
	return item, nil
}

func GetGroupNotificationBySender(senderID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM group_notifications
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
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "group"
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

func GetGroupNotificationByReceiver(receiverID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM group_notifications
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
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "group"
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

func GetGroupNotificationByGroup(groupID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM group_notifications
		WHERE group_id = ?
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, groupID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	list := make([]global.Notification, 0)
	for rows.Next() {
		var isRead int
		var item global.Notification
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &item.ObjectID, &item.Action, isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "group"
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

func SetGroupNotification(senderID, receiverID, groupID int, action string) (string, error) {
	query := `
		INSERT INTO group_notifications
		(sender_id, receiver_id, group_id, action)
		VALUES (?, ?, ?, ?)
		RETURNING notification_id

	`
	var id string
	err := global.DB.QueryRow(query, senderID, receiverID, groupID, action).Scan(&id)
	return id, err
}

func SetGroupNotificationRead(notificationID string) error {
	query := `
		UPDATE group_notifications
		SET is_read = 1
		WHERE notification_id = ?
	`
	_, err := global.DB.Exec(query, notificationID)
	return err
}

func SetReceivedGroupNotificationsRead(receiverID int) error {
	query := `
		UPDATE group_notifications
		SET is_read = 1
		WHERE receiver_id = ?
	`
	_, err := global.DB.Exec(query, receiverID)
	return err
}

func DeleteGroupNotification(notificationID string) error {
	query := `
		DELETE FROM group_notifications
		WHERE notification_id = ?
	`

	_, err := global.DB.Exec(query, notificationID)
	return err
}

func DeleteGroupNotificationTx(tx global.Tx, notificationID string) error {
	query := `
		DELETE FROM group_notifications
		WHERE notification_id = ?
	`

	_, err := global.DB.Exec(query, notificationID)
	return err
}
