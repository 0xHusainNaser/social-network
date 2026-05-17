package users

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get the profile of some one
/*
	{
		"userId":1
		"avatar":true // to get the avatar image only.
	}
*/
// if the user if private, the requester must be one of his followers
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserId int  `json:"userId"`
		Avatar bool `json:"avatar"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		log.Printf("error %s:{ PG1 } - %v", path, err)
		return
	}

	session, _ := middleware.AuthMW(r)
	if request.UserId == 0 {
		request.UserId = session.UserID
	}

	if responses.BlockCheck(w, path, session.UserID, request.UserId) {
		log.Printf("error %s:{ PG2 }", path)
		return
	}

	privacy, err := queries.GetUserPrivacyLevel(request.UserId)
	if err != nil {
		log.Printf("error %s:{ PG3 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}

	if request.UserId != session.UserID && privacy == global.Private {
		followers, err := queries.GetFollowers(request.UserId)
		// log.Printf("%#v\n: ", followers)
		if err != nil {
			log.Printf("error %s:{ PG4 } - %v", path, err)
			responses.DBError(w, err, path)
			return
		}
		if _, isFollower := followers[session.UserID]; !isFollower {
			username, err := queries.GetUsernameByID(request.UserId)
			if err != nil {
				responses.DBError(w, err, path)
				return
			}
			responses.SuccussFetch(w, struct {
				UserId   int
				Username string
				Privacy int
			}{session.UserID, username,privacy}, path)
			return
		}
	}

	profile, err := queries.GetUserProfile(request.UserId)
	if err != nil {
		log.Printf("error %s:{ PG5 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}

	if request.Avatar {
		http.ServeFile(w, r, "uploads/"+profile.Avatar)
		return
	}

	responses.SuccussFetch(w, prepareProfile(profile), path)
}

// my bad bro, i had to.
type profile struct {
	ID          int
	Role        string
	Username    string
	FirstName   string
	LastName    string
	DateOfBirth string
	Gender      string
	Email       string
	CreatedAt   string
	HasAvatar   bool
	Nickname    string
	Bio         string
	Privacy     int
}

func prepareProfile(p global.Profile) profile {
	return profile{p.ID, p.Role, p.Username, p.FirstName, p.LastName, p.DateOfBirth, p.Gender, p.Email, p.CreatedAt, p.Avatar != "", p.Nickname, p.Bio, p.Privacy}
}
