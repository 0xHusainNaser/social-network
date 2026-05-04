package directmessages

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
	"strconv"
	"time"
)

// delete a single message
//
//	needs to be the one who sent it, and within a cretin
//	timeframe from sending the message.
//	{
//		"messageId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID int `json:"messageId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.ID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	messageFetch, err := queries.GetDirectMessage(request.ID)
	if err != nil {
		log.Printf("error %s:{ DMD } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}
	if messageFetch.Sender.ID != session.UserID {
		responses.Forbidden(w, path)
		return
	}
	sentAt, err := time.Parse("2006-01-02 15:04:05", messageFetch.TimeStamp)
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}
	if time.Since(sentAt) > global.TimeToDeleteMessage {
		responses.Forbidden(w, path)
		return
	}
	err = queries.DeleteDirectMessage(global.DB, request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	channel, exists := wssec.Connections[messageFetch.Receiver.ID]
	if exists {
		channel.Chan <- wssec.Notification{Category: "direct", Action: "modify", ObjectID: strconv.Itoa(int(messageFetch.ID))}
	}

	responses.SuccussOK(w, path)
}
