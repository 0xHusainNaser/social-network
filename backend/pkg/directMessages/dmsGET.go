package directmessages

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get a single message
//
//	must be the sender of receiver of that message.
//	{
//		"messageId"=1
//	}
//
// to get a private chat
//
//	{
//		"userId":1 		// the one u messaging
//		"targetId":32,
//		"steps":2
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		MessageID int `json:"messageId"`
		UserID    int `json:"userId"`
		TargetID  int `json:"targetId"`
		Steps     int `json:"steps"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.MessageID != 0 && request.UserID != 0 {
		responses.InvalidRequest(w, path)
		return
	}

	if request.MessageID != 0 {
		messageFetch, err := queries.GetDirectMessage(request.MessageID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}

		if session.UserID != messageFetch.Sender.ID && session.UserID != messageFetch.Receiver.ID {
			responses.Forbidden(w, path)
			return
		}

		otherGuy := messageFetch.Receiver.ID
		if session.UserID == otherGuy {
			otherGuy = messageFetch.Sender.ID
		}
		if responses.BlockCheck(w, path, session.UserID, otherGuy) {
			return
		}

		responses.SuccussFetch(w, prepareResponse(messageFetch), path)
	} else if request.UserID != 0 && request.UserID != session.UserID {
		if request.Steps == 0 {
			responses.InvalidRequest(w, path)
			return
		}
		chatsFetch, err := queries.GetDirectChat(session.UserID, request.UserID, request.TargetID, request.Steps)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}

		if responses.BlockCheck(w, path, session.UserID, request.UserID) {
			return
		}

		responses.SuccussFetch(w, prepareResponseChat(chatsFetch), path)
	} else {
		responses.InvalidRequest(w, path)
	}
}

// to get a single message image
//
//	must be the sender or receiver of that message
//	{
//		"messageId":1
//	}
func HandlerDirectMessagesImage(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		responses.InvalidMethod(w, path)
		return
	}

	var request struct {
		ID int `json:"messageId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.ID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	messageFetch, err := queries.GetDirectMessage(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if session.UserID != messageFetch.Sender.ID && session.UserID != messageFetch.Receiver.ID {
		responses.Forbidden(w, path)
		return
	}

	http.ServeFile(w, r, "uploads/"+messageFetch.Image)
}
