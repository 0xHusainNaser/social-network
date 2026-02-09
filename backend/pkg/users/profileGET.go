package users

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
	{
		"userId":1
	}
*/
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserId int `json:"userId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	privacy, err := queries.GetUserPrivacyLevel(request.UserId)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if request.UserId != session.UserID && privacy == 1 {
	followers, err := queries.GetFollowers(request.UserId)
		log.Printf("%#v\n: ", followers)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if _, isFollower := followers[session.UserID]; !isFollower {

			responses.Forbidden(w, path)
			return
		}
	}

	profile, err := queries.GetUserProfile(request.UserId)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, profile, path)
}
