package wssec

// import (
// 	"social-network/pkg/global"
// )

// var (
// 	// map["1userId-2userId"]map[userId]channel
// 	chats = make(map[string][]Conn)
// 	// map[userIDs]Conn
// 	Connections = make(map[int]Conn)
// )

// type Conn struct {
// 	ChatID  string
// 	UserID  string
// 	Sent chan global.DMWSMessage
// 	Deleted chan global.DMWSMessage
// 	Modified chan global.DMWSMessage
// }

// func Connect(chatID string) 

// func (conn *Conn) SendMessage(body string) error {
// 	if !isValidBody(body) {
// 		return errors.New("Invalid Body")
// 	}
// 	for _, connection := range chats[conn.ChatID] {
// 		connection.Channel <-
// 	}
// }

// func isValidBody(body string) bool {
// 	if len(body) < 1 || len(body) > 250 {
// 		return false
// 	}
// 	for _, r := range body {
// 		if !unicode.IsPrint(r) {
// 			return false
// 		}
// 	}
// 	return true
// }

// {
// 	"type":"new" | "deleted" | "modified",
// 	"messageId":1,
// 	"senderId": 1,
// 	"body":
// }
// if modified, he need to request the thing again from the qpi and replace it
// if deleted, just remove it
// if new, add it