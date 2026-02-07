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
//	}
//
// get a group chat
//
//	{
//		"groupId":1
//	}
//
// info: to get a group chat or a single message,
// the user must be in the group where the message was sent.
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

		// getAllMessages(w,r)
	}
}

func getMessage(w http.ResponseWriter, r *http.Request, messageID int) {
	message, err := queries.GetMessage(messageID)
	if err != nil {
		log.Println("4:", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, prepareResponse(message), path)
}

func getGroupChat(w http.ResponseWriter, r *http.Request, groupID int) {
	chat, err := queries.GetGroupChat(groupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, prepareResponseChat(chat), path)
}

// This function is insecure, making any user able to get messages in all group chats
//
// # If must be used, let only admin of the application able to use it
//
// Deprecated: getAllMessages is deprecated.
// Use getGroupChat instead.
func getAllMessages(w http.ResponseWriter, r *http.Request) {
	messages, err := queries.GetAllMessages()
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, prepareResponseChat(messages), path)
}

// get a specific message
//
//	must be in the group
//	{
//		"messageId":1,
//	}
func HandlerGroupChatImages(w http.ResponseWriter, r *http.Request) {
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
	messageFetch, err := queries.GetMessage(request.ID)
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
	message, err := queries.GetMessage(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	http.ServeFile(w, r, "uploads/"+message.Image.Name)
}
