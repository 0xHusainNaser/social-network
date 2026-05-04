package groupchats

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
	"strconv"
	"time"
)

// delete a message
//
//	{
//		"messageId":1
//	}
//
// must be the sender within the time period
// or an admin.
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		MessageID int `json:"messageId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.MessageID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	messageFetch, err := queries.GetMessage(request.MessageID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	membersFetch, err := queries.GetGroupMembers(messageFetch.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	isAdmin := groupmembers.IsAdmin(session.UserID, membersFetch)

	if session.UserID == messageFetch.UserID && !isAdmin {
		sentAtStr := messageFetch.TimeStamp
		sentAt, err := time.Parse("2006-01-02 15:04:05", sentAtStr)
		if err != nil {
			responses.InternalError(w, err, path)
			return
		}
		if time.Since(sentAt) > global.TimeToDeleteMessage {
			responses.Forbidden(w, path)
			return
		}
	} else if !isAdmin {
		responses.Forbidden(w, path)
		return
	}

	if err = queries.DeleteMessage(messageFetch.MessageID); err != nil {
		responses.DBError(w, err, path)
		return
	}

	for _, member := range membersFetch {
		if session.UserID != member.UserID {
			channel, exist := wssec.Connections[member.UserID]
			if exist {
				channel.Chan <- wssec.Notification{Category: "group", Action: "delete", ObjectID: strconv.Itoa(int(request.MessageID))}
			}
		}
	}

	responses.SuccussOK(w, path)
}
