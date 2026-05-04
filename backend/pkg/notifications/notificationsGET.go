package notifications

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
returns all sent and received notifications for the user

	{
		nil
	}

return one notification

	{
		"notificationId":"uuid"
	}
*/
func handleGet(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	var request struct {
		ID string `json:"notificationId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.ID != "" {
		notification, err := queries.GetNotification(request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}

		responses.SuccussFetch(w, notification, path)
		return
	}
	received, err := queries.GetNotificationsByReceiver(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	sent, err := queries.GetNotificationsBySender(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, global.NotificationPacket{Sent: sent, Received: received}, path)
}
