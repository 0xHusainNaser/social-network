package directmessages

import (
	"social-network/pkg/global"
	"time"
)

func prepareResponse(dm global.DirectMessage) global.DMResponse {
	var res global.DMResponse
	res.HasImage = dm.Image != ""
	res.ID = dm.ID
	res.Sender = dm.Sender
	res.Receiver = dm.Receiver
	res.Body = dm.Body
	res.TimeStamp = dm.TimeStamp
	sentAt, _ := time.Parse("2006-01-02 15:04:05", dm.TimeStamp)
	res.TimeToEdit = sentAt.Add(global.TimeToDeleteMessage).Format("2006-01-02 15:04:05")
	return res
}

func prepareResponseChat(dms []global.DirectMessage) []global.DMResponse {
	chat := make([]global.DMResponse, 0)
	for _, dm := range dms {
		chat = append(chat, prepareResponse(dm))
	}
	return chat
}
