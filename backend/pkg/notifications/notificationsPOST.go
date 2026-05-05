package notifications

import (
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strings"
)

// accept follow request
//
//	must be the receiver
//	{
//		"notificationId":"uuid",
//		"action" : ("accept_follow","accept_request","accept_invite", "accept_event",
//					"reject_follow","reject_request","reject_invite", "reject_event")
//	}
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request global.NotificationAction
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	parts := strings.Split(request.Action, "_")
	if len(parts) != 2 {
		responses.InvalidRequest(w, path)
		return
	}
	action, requestType := parts[0], parts[1]

	if !slices.Contains([]string{"follow", "invite", "request", "event"}, requestType) {
		responses.InvalidRequest(w, path)
		return
	}

	if !slices.Contains([]string{"accept", "reject"}, action) {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	notificationFetch, err := queries.GetNotification(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	tx, err := global.DB.Begin()
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}
	defer tx.Rollback()

	if action == "reject" {
		if notificationFetch.SenderID != session.UserID && notificationFetch.ReceiverID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
		err = queries.DeleteNotificationTx(tx, request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else {
		if notificationFetch.ReceiverID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
		if requestType == "follow" {
			err := queries.SetFollowing(notificationFetch.SenderID, notificationFetch.ReceiverID)
			if err != nil {
				responses.DBError(w, err, path)
				return
			}
			if err := queries.DeleteNotificationTx(tx, request.ID); err != nil {
				responses.DBError(w, err, path)
				return
			}
		} else if requestType == "request" {
			if err := queries.SetGroupMember(notificationFetch.ObjectID, notificationFetch.SenderID, "member"); err != nil {
				responses.DBError(w, err, path+"H")
				return
			}
			if err := queries.DeleteNotificationTx(tx, request.ID); err != nil {
				responses.DBError(w, err, path+"D")
				return
			}
		} else if requestType == "invite" {
			if err := queries.SetGroupMember(notificationFetch.ObjectID, notificationFetch.ReceiverID, "member"); err != nil {
				responses.DBError(w, err, path+"H")
				return
			}
			if err := queries.DeleteNotificationTx(tx, request.ID); err != nil {
				responses.DBError(w, err, path+"D")
				return
			}
		} else { // if requestType == "event"
			interactionPrevFetch, err := queries.GetInteractionByUserAndEvent(session.UserID, notificationFetch.ObjectID)
			if action == "accept" {
				action = "going"
			} else {
				action = "not_going"
			}
			if err == nil {
				err := queries.DeleteEventInteraction(interactionPrevFetch.ID)
				if err != nil {
					responses.DBError(w, err, path)
					return
				}
			}
			if interactionPrevFetch.Action != action {
				if err := queries.SetEventInteraction(session.UserID, notificationFetch.ObjectID, action); err != nil {
					responses.DBError(w, err, path)
					return
				}
			}
			if err := queries.DeleteNotificationTx(tx, request.ID); err != nil {
				responses.DBError(w, err, path+"D")
				return
			}
		}
	}
	err = tx.Commit()
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}

// 200,{:request sent}
