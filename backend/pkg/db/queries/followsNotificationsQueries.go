package queries

import (
	"social-network/pkg/global"
)

func GetFollowNotification(notificationID string) (global.Notification, error) {
	query := `
		SELECT * 
		FROM follows_notifications
		WHERE notification_id = ?
	`
	var item global.Notification
	var isRead int
	err := global.DB.QueryRow(query, notificationID).Scan(&item.ID, &item.ReceiverID, &item.SenderID, &isRead, &item.TimeStamp)
	if err != nil {
		return global.Notification{}, err
	}
	item.ObjectType = "follow"
	if isRead == 1 {
		item.IsRead = true
	}
	return item, nil
}

func GetFollowsNotificationsBySender(senderID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM follows_notifications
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
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "follow"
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

func GetFollowsNotificationsByReceiver(receiverID int) ([]global.Notification, error) {
	query := `
		SELECT *
		FROM follows_notifications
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
		err := rows.Scan(&item.ID, &item.ReceiverID, &item.SenderID, &isRead, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		item.ObjectType = "follow"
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

func SetFollowNotification(senderID, receiverID int) (string, error) {
	query := `
		INSERT INTO follows_notifications
		(sender_id, receiver_id)
		VALUES (?, ?)
		RETURNING notification_id
	`
	var id string
	err := global.DB.QueryRow(query, senderID, receiverID).Scan(&id)

	return id, err
}

func SetFollowNotificationRead(notificationID string) error {
	query := `
		UPDATE follows_notifications
		SET is_read = 1
		WHERE notification_id = ?
	`
	_, err := global.DB.Exec(query, notificationID)
	return err
}

func SetReceivedFollowNotificationsRead(receivedID int) error {
	query := `
		UPDATE follows_notifications
		SET is_read = 1
		WHERE receiver_id = ?
	`
	_, err := global.DB.Exec(query, receivedID)
	return err
}

func DeleteFollowNotification(notificationID string) error {
	query := `
		DELETE FROM follows_notifications
		WHERE notification_id = ?
	`

	_, err := global.DB.Exec(query, notificationID)
	return err
}

func DeleteFollowNotificationTx(tx global.Tx, notificationID string) error {
	query := `
		DELETE FROM follows_notifications
		WHERE notification_id = ?
	`

	_, err := global.DB.Exec(query, notificationID)
	return err
}
