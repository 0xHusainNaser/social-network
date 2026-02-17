package follows

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
)

// a user can follow some one by giving their id
//
//	{
//		"userId"1
//	}
//
// returns 201-Created if the user profile is public
//
// returns 200-OK if the user profile is private, and a notification will be sent.
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID int `json:"userId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.ID == 0 || session.UserID == request.ID {
		responses.InvalidRequest(w, path)
		return
	}

	if responses.BlockCheck(w, path, session.UserID, request.ID) {
		return
	}

	followers, err := queries.GetFollowings(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if _, exists := followers[request.ID]; exists {
		responses.InvalidRequest(w, path)
		return
	}

	privacyLevel, err := queries.GetUserPrivacyLevel(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if privacyLevel == global.Public {
		err := queries.SetFollowing(session.UserID, request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussCreated(w, path)
	} else { // privacyLevel == global.Private
		res, err := queries.SetFollowNotification(session.UserID, request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		channel, exists := wssec.Connections[request.ID]
		if exists {
			id, err := res.LastInsertId()
			if err == nil {
				channel.Chan <- wssec.Notification{Category: "notify-follow", Action: "new", ObjectID: int(id)}
			}
		}
		responses.SuccussOK(w, path)
	}
}
