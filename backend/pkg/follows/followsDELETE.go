package follows

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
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
	var request struct {
		FollowedID int `json:"followedId"` // unfollow
		FollowerID int `json:"followerId"` // remove follower
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)

	// if the user give both followed and follower ids
	if request.FollowedID != 0 && request.FollowerID != 0 {
		responses.InvalidRequest(w, path)
		return
	}

	if request.FollowedID != 0 { // unfollow
		followings, err := queries.GetFollowings(session.UserID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if _, exists := followings[request.FollowedID]; !exists {
			responses.InvalidRequest(w, path)
			return
		}

		if err := queries.DeleteFollowing(session.UserID, request.FollowedID); err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else { // request.FollowerID != 0 | remove follower
		log.Printf("error %s:{ follow-213 }", path)
		followers, err := queries.GetFollowers(session.UserID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if _, exists := followers[request.FollowerID]; !exists {
			responses.InvalidRequest(w, path)
			return
		}
		log.Printf("error %s:{ follow-324 }", path)
		if err := queries.DeleteFollowing(request.FollowerID, session.UserID); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}

	responses.SuccussOK(w, path)

}
