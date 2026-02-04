package directmessages

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"time"
)

// delete a single message
//
//	{
//		"messageId":1
//	}
//
// delete all sent messages to a user
//
//	{
//		"userId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.DMRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.ID != 0 {
		messageFetch, err := queries.GetDirectMessage(request.ID)
		if err != nil {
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
		if time.Since(sentAt) > time.Minute*global.TimeToDeleteMessage {
			responses.Forbidden(w, path)
			return
		}
		err = queries.DeleteDirectMessage(global.DB, request.ID)
		if err != nil {
			responses.DBError(w,err,path)
			return
		}
	} else {
		responses.InvalidRequest(w,path)
	}

	responses.SuccussOK(w,path)
}
