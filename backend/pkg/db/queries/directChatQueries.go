package queries

import (
	"database/sql"
	"fmt"
	"math"
	"slices"
	"social-network/pkg/global"
)

func GetDirectMessage(messageID int) (global.DirectMessage, error) {
	query := `
		SELECT 
		m.message_id,
		m.sender_id, s.username,
		m.receiver_id, r.username,
		m.body, COALESCE(m.image, ''), m.created_at
		FROM direct_messages AS m
		JOIN users AS s ON m.sender_id = s.user_id
		JOIN users AS r ON m.receiver_id = r.user_id
		WHERE m.message_id = ?;
	`
	var message global.DirectMessage
	err := global.DB.QueryRow(query, messageID).Scan(&message.ID, &message.Sender.ID, &message.Sender.Username, &message.Receiver.ID, &message.Receiver.Username, &message.Body, &message.Image, &message.TimeStamp)
	if err != nil {
		return global.DirectMessage{}, err
	}
	return message, err
}

func GetDirectChat(user1, user2, targetId, steps int) ([]global.DirectMessage, error) {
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
		SELECT 
		m.message_id,
		m.sender_id, s.username,
		m.receiver_id, r.username,
		m.body, m.image, m.created_at
		FROM direct_messages AS m
		JOIN users AS s ON m.sender_id = s.user_id
		JOIN users AS r ON m.receiver_id = r.user_id
		WHERE ((m.sender_id = ? AND m.receiver_id = ?)
		   OR (m.sender_id = ? AND m.receiver_id = ?))` + fmt.Sprintf(` AND
			 m.message_id %s  ? 
			ORDER BY m.message_id %s
		 	LIMIT ?`, operation, order)
	// log.Printf("error %s:{ 4867 } - opp:%v, tar:%v, steps:%v, order:%v", "ContentCheck", operation, targetId, steps, order)
	rows, err := global.DB.Query(query, user1, user2, user2, user1, targetId, steps)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	chat := make([]global.DirectMessage, 0)
	for rows.Next() {
		var message global.DirectMessage
		err := rows.Scan(&message.ID, &message.Sender.ID, &message.Sender.Username, &message.Receiver.ID, &message.Receiver.Username, &message.Body, &message.Image, &message.TimeStamp)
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
	// log.Printf("error %s:{ 89472 } - %#v", "ResponseCheck", GetIDs(chat))
	return chat, nil
}

// Deprecated: idk why i added this...
func GetIDs(chat []global.DirectMessage) []int {
	var ids []int
	for _, message := range chat {
		ids = append(ids, message.ID)
	}
	return ids
}

func SetDirectMessage(senderID, receiverID int, body, image string) (sql.Result, error) {
	query := `
		INSERT INTO direct_messages
		(sender_id, receiver_id, body, image)
		VALUES (?, ?, ?, ?)
	`
	res, err := global.DB.Exec(query, senderID, receiverID, body, image)
	return res, err
}

// tx is a DB transaction
//
// if u don't want to use one just put global.DB
func SetDirectMessageBody(tx global.Tx, dmID int, body string) error {
	query := `
		UPDATE direct_messages
		SET body = ?
		WHERE message_id = ?
	`
	_, err := tx.Exec(query, body, dmID)
	return err
}

func SetDirectMEssageImage(tx global.Tx, dmID int, image string) error {
	query := `
		UPDATE direct_messages
		SET image = ?
		WHERE message_id = ?
	`
	_, err := tx.Exec(query, image, dmID)
	return err
}

func DeleteDirectMessage(tx global.Tx, dmID int) error {
	query := `
		DELETE FROM direct_messages
		WHERE message_id = ?
	`
	_, err := tx.Exec(query, dmID)
	return err
}
