package groupchats

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
	{
		"groupId":""
		"messageId":""
	}
*/

func handleDelete(w http.ResponseWriter, r *http.Request) {
	messageReq := global.ChatMessage{}
	if err := auth.JsonRequest(w, r, path, &messageReq); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if messageReq.MessageID != 0 {
		messageFetch, err := queries.GetMessage(messageReq.MessageID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}

		groupFetch, err := queries.GetGroup(messageFetch.GroupID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}

		if messageFetch.UserID != session.UserID && groupFetch.OwnerID != session.UserID {
			responses.Forbidden(w, path)
			return
		}

		if err = queries.DeleteMessage(messageFetch.MessageID); err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else if messageReq.GroupID != 0 {
		groupFetch, err := queries.GetGroup(messageReq.GroupID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if groupFetch.OwnerID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
		if err = queries.DeleteGroupChat(groupFetch.GroupID); err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else {
		responses.InvalidRequest(w, path)
		return
	}
	responses.SuccussOK(w, path)
}
