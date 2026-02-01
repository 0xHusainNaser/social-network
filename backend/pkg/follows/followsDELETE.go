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
// must be followed before hand
//
//	{
//		"followedId":1
//	}
//
// to remove someone from your followers
// must be following you before hand
//
//	{
//		"followerId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.Following
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)

	// if the user give both followed and follower ids
	if request.FollowedID != 0 && request.FollowerID != 0 {
		responses.InvalidRequest(w, path)
		return
	}

	if request.FollowedID != 0 {
		followed, err := queries.GetFollowings(session.UserID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if !isFollower(request.FollowedID, followed) {
			responses.InvalidRequest(w, path)
			return
		}

		if err := queries.DeleteFollowing(session.UserID, request.FollowedID); err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else {
		followers, err := queries.GetFollowers(session.UserID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if !isFollower(request.FollowerID, followers) {
			responses.InvalidRequest(w, path)
			return
		}

		if err := queries.DeleteFollowing(session.UserID, request.FollowerID); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}

	responses.SuccussOK(w, path)

}
