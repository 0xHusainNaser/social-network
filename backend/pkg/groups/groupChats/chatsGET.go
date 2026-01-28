package groupchats

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get a specific message
//
//	{
//		"messageId":1,
//		"groupId":1
//	}
//
// get a group chat
//
//	{
//		"groupId":1
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.ChatMessage
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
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
		getMessage(w, r, request.MessageID)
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
		getGroupChat(w, r, request.GroupID)
	} else {
		responses.InvalidRequest(w, path)

		// getAllMessages(w, r)
	}
}

func getMessage(w http.ResponseWriter, r *http.Request, messageID int) {
	message, err := queries.GetMessage(messageID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, message, path)
}

func getGroupChat(w http.ResponseWriter, r *http.Request, groupID int) {
	chat, err := queries.GetGroupChat(groupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, chat, path)
}

// ! SHOULDN'T BE USED, I MEAN WTF?
func getAllMessages(w http.ResponseWriter, r *http.Request) {
	messages, err := queries.GetAllMessages()
	if err != nil {
		log.Println(err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, messages, path)
}
