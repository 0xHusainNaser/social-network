package follows

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get the followings and the followers of a user
// user must not be private
//
//	{
//		"userId":1 // if null the user's self id will be used
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.User
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if request.ID == 0 {
		request.ID = session.UserID
	}

	followers, err := queries.GetFollowers(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	followings, err := queries.GetFollowings(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if session.UserID != request.ID {
		privacyLevel, err := queries.GetUserPrivacyLevel(request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if privacyLevel == global.Private && !isFollower(session.UserID, followers) {
			responses.Forbidden(w, path)
			return
		}
	}

	responses.SuccussFetch(w, global.FollowsPacket{Followers: followers, Following: followings}, path)
}
