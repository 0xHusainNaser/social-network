package follows

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to unfollow someone
//
//	{
//		"userId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.UserID
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	followings, err := queries.GetFollowings(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !isFollower(request.ID, followings) {
		responses.InvalidRequest(w,path)
		return
	}
	
}
