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
//	must be the receiver
//	{
//		"notificationId":"uuid",
//		"action" : ("accept_follow","accept_request","accept_invite",
//					"reject_follow","reject_request","reject_invite")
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

	if !slices.Contains([]string{"follow", "invite", "request"}, requestType) {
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

	if action == "reject" {
		if notificationFetch.SenderID != session.UserID && notificationFetch.ReceiverID != session.UserID {
			tx.Rollback()
			responses.Forbidden(w, path)
			return
		}
		err = queries.DeleteNotificationTx(tx, request.ID)
		if err != nil {
			tx.Rollback()
			responses.DBError(w, err, path)
			return
		}
	} else {
		if notificationFetch.ReceiverID != session.UserID {
			tx.Rollback()
			responses.Forbidden(w, path)
			return
		}
		if requestType == "follow" {
			err := queries.SetFollowing(notificationFetch.SenderID, notificationFetch.ReceiverID)
			if err != nil {
				tx.Rollback()
				responses.DBError(w, err, path)
				return
			}
			if err := queries.DeleteNotificationTx(tx, request.ID); err != nil {
				tx.Rollback()
				responses.DBError(w, err, path)
				return
			}
		} else if requestType == "request" {
			if err := queries.SetGroupMember(notificationFetch.ObjectID, notificationFetch.SenderID, "member"); err != nil {
				tx.Rollback()
				responses.DBError(w, err, path+"H")
				return
			}
			if err := queries.DeleteNotificationTx(tx, request.ID); err != nil {
				tx.Rollback()
				responses.DBError(w, err, path+"D")
				return
			}
		} else { // requestType == "invite"
			if err := queries.SetGroupMember(notificationFetch.ObjectID, notificationFetch.ReceiverID, "member"); err != nil {
				tx.Rollback()
				responses.DBError(w, err, path+"H")
				return
			}
			if err := queries.DeleteNotificationTx(tx, request.ID); err != nil {
				tx.Rollback()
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
