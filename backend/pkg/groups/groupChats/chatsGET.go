package groupchats

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get a specific message
//
//	{
//		"messageId":1,
//	}
//
// get a group chat
//
//		{
//			"groupId":1,
//	 	"steps":20,
//			"targetId":23  	// can be null (0)
//		}
//
// info: to get a group chat or a single message,
// the user must be in the group where the message was sent.
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		MessageID int `json:"messageId"`
		GroupID   int `json:"groupId"`
		TargetID  int `json:"targetId"`
		Steps     int `json:"steps"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if (request.GroupID == 0 && request.MessageID == 0) ||
		(request.GroupID != 0 && request.MessageID != 0) {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.MessageID != 0 {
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
		if !groupmembers.IsMember(session.UserID, membersFetch) {
			responses.Forbidden(w, path)
			return
		}
		responses.SuccussFetch(w, prepareResponse(messageFetch), path)
	} else if request.GroupID != 0 {
		membersFetch, err := queries.GetGroupMembers(request.GroupID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if !groupmembers.IsMember(session.UserID, membersFetch) {
			responses.Forbidden(w, path)
			return
		}
		if request.Steps == 0 {
			responses.InvalidRequest(w, path)
			return
		}
		chat, err := queries.GetGroupChat(request.GroupID, request.TargetID, request.Steps)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, prepareResponseChat(chat), path)
	}
}
