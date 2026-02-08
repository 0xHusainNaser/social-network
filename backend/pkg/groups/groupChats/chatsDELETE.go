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
	"time"
)

// delete a message
//
//	{
//		"messageId":1
//	}
//
// delete all messages in a group //! should be deprecated.
//
//	{
//		"groupId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	messageReq := global.ChatMessage{}
	if err := auth.JsonRequest(w, r, path, &messageReq); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	var membersFetch []global.Member
	if messageReq.MessageID != 0 {
		messageFetch, err := queries.GetMessage(messageReq.MessageID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}

		membersFetch, err = queries.GetGroupMembers(messageFetch.GroupID)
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
			if time.Since(sentAt) > time.Minute*global.TimeToDeleteMessage {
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
	} else {
		responses.InvalidRequest(w, path)
		return
	}
	for _, member := range membersFetch {
		if session.UserID != member.UserID {
			channel, exist := wssec.Connections[member.UserID]
			if exist {
				channel.Chan <- wssec.Notification{Category: "group", Action: "delete", ObjectID: messageReq.MessageID}
			}
		}
	}
	responses.SuccussOK(w, path)
}

//! deprecated stuff: due to it being, just horrible to deal with.
// else if messageReq.GroupID != 0 {
// 		groupFetch, err := queries.GetGroup(messageReq.GroupID)
// 		if err != nil {
// 			responses.DBError(w, err, path)
// 			return
// 		}
// 		membersFetch, err = queries.GetGroupMembers(messageReq.GroupID)
// 		if err != nil {
// 			responses.DBError(w, err, path)
// 			return
// 		}
// 		if !groupmembers.IsAdmin(session.UserID, membersFetch) {
// 			responses.Forbidden(w, path)
// 			return
// 		}
// 		if err = queries.DeleteGroupChat(groupFetch.GroupID); err != nil {
// 			responses.DBError(w, err, path)
// 			return
// 		}
// 	}
