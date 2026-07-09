package queries

import (
	"database/sql"
	"fmt"
	"math"
	"slices"
	"social-network/pkg/global"
)

func SetChatMessage(groupID, userID int, body string, image string) (sql.Result, error) {
	query := `
		INSERT INTO chat_messages 
		(group_id, user_id, body, image)
		VALUES (?, ?, ?, ?)
	`
	res, err := global.DB.Exec(query, groupID, userID, body, image)
	return res, err
}

func GetMessage(messageID int) (global.ChatMessage, error) {
	query := `
		SELECT message_id, group_id, user_id, body, image, created_at
		FROM chat_messages
		WHERE message_id = ?
	`
	var message global.ChatMessage
	err := global.DB.QueryRow(query, messageID).Scan(&message.MessageID, &message.GroupID, &message.UserID, &message.Body, &message.Image.Name, &message.TimeStamp)
	if err != nil {
		return global.ChatMessage{}, err
	}
	return message, nil
}

func GetAllMessages() ([]global.ChatMessage, error) {
	query := "SELECT message_id, group_id, user_id, body, COALESCE(image, '') AS image , created_at FROM chat_messages"
	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	chat := make([]global.ChatMessage, 0)
	for rows.Next() {
		var message global.ChatMessage
		err := rows.Scan(&message.MessageID, &message.GroupID, &message.UserID, &message.Body, &message.Image.Name, &message.TimeStamp)
		if err != nil {
			return nil, err
		}

		chat = append(chat, message)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return chat, nil
}

func GetGroupChat(groupID, targetId, steps int) ([]global.ChatMessage, error) {
	order := "ASC"
	operation := ">"
	if steps < 0 {
		order = "DESC"
		if targetId != 0 {
			operation = "<"
		}
	}
	steps = int(math.Abs(float64(steps)))
	query := `
		SELECT message_id, group_id, user_id, body, image, created_at
		FROM chat_messages
		WHERE group_id = ?` + fmt.Sprintf(` AND
			message_id %s  ? 
			ORDER BY message_id %s
		 	LIMIT ?`, operation, order)
	rows, err := global.DB.Query(query, groupID, targetId, steps)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	chat := make([]global.ChatMessage, 0)
	for rows.Next() {
		var message global.ChatMessage
		err := rows.Scan(&message.MessageID, &message.GroupID, &message.UserID, &message.Body, &message.Image.Name, &message.TimeStamp)
		if err != nil {
			return nil, err
		}

		chat = append(chat, message)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if order == "ASC" {
		slices.Reverse(chat)
	}
	return chat, nil
}

func GetUserGroupChat(groupID, userID int) ([]global.ChatMessage, error) {
	query := `
		SELECT (message_id, group_id, user_id, body, image, created_at)
		FROM chat_messages
		WHERE group_id = ? && user_id = ?
	`
	rows, err := global.DB.Query(query, groupID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	chat := make([]global.ChatMessage, 0)
	for rows.Next() {
		var message global.ChatMessage
		err := rows.Scan(&message.MessageID, &message.GroupID, &message.UserID, &message.Body, &message.Image.Name, &message.TimeStamp)
		if err != nil {
			return nil, err
		}

		chat = append(chat, message)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return chat, nil
}

func GetUserAllMessages(userID int) ([]global.ChatMessage, error) {
	query := `
		SELECT (message_id, group_id, user_id, body, image, created_at)
		FROM chat_messages
		WHERE user_id = ?
	`
	rows, err := global.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	chat := make([]global.ChatMessage, 0)
	for rows.Next() {
		var message global.ChatMessage
		err := rows.Scan(&message.MessageID, &message.GroupID, &message.UserID, &message.Body, &message.Image.Name, &message.TimeStamp)
		if err != nil {
			return nil, err
		}

		chat = append(chat, message)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return chat, nil
}

func DeleteMessage(messageID int) error {
	query := `
		DELETE FROM chat_messages
		WHERE message_id = ?
	`
	_, err := global.DB.Exec(query, messageID)
	return err
}

func DeleteGroupChat(groupID int) error {
	query := `
		DELETE FROM chat_messages
		WHERE group_id = ?
	`
	_, err := global.DB.Exec(query, groupID)
	return err
}

func DeleteUserGroupChat(userID, groupID int) error {
	query := `
		DELETE FROM chat_messages
		WHERE group_id = ? && user_id = ?
	`
	_, err := global.DB.Exec(query, groupID, userID)
	return err
}

func DeleteUserAllMessages(userID int) error {
	query := `
		DELETE FROM chat_messages
		WHERE user_id = ?
	`
	_, err := global.DB.Exec(query, userID)
	return err
}
