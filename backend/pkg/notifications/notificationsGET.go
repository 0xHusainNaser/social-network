package notifications

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// returns all sent and received notifications for the user
func handleGet(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)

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
