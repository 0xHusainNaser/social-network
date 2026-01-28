package notifications

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

func handleGet(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)

	received, err := queries.GetNotificationByReceiver(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	sent, err := queries.GetNotificationBySender(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, global.NotificationPacket{Sent: sent, Received: received}, path)
}
