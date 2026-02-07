package groupchats

import (
	"social-network/pkg/global"
	"unicode"
)

func IsValidBody(body string) bool {
	if len(body) < 1 || len(body) > 250 {
		return false
	}
	for _, r := range body {
		if !unicode.IsPrint(r) {
			return false
		}
	}
	return true
}

func prepareResponse(dm global.ChatMessage) global.ChatMessageRes {
	var res global.ChatMessageRes
	res.HasImage = dm.Image.Name != ""
	res.MessageID = dm.MessageID
	res.UserID = dm.UserID
	res.GroupID = dm.GroupID
	res.Body = dm.Body
	res.TimeStamp = dm.TimeStamp
	return res
}

func prepareResponseChat(dms []global.ChatMessage) []global.ChatMessageRes {
	chat := make([]global.ChatMessageRes, 0)
	for _, dm := range dms {
		chat = append(chat, prepareResponse(dm))
	}
	return chat
}
