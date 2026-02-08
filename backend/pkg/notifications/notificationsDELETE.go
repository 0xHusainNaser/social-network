package notifications

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to delete a notification
// 	must be the sender or receiver.
// {
// 	notificationId:"uuid"
// }
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.Notification
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.ID != "" {
		notificationFetch, err := queries.GetNotification(request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if notificationFetch.ReceiverID != session.UserID && notificationFetch.SenderID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
		err = queries.DeleteNotification(request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else {
		responses.InvalidRequest(w, path)
		return
	}

	responses.SuccussOK(w, path)
}
