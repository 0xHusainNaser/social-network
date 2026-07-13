package controlUsers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/responses"
)

/*
!get specific user

	{
		"userId":1
		avatar : bool
	}

!get all users

	{}
*/
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserID int  `json:"userId"`
		Avatar bool `json:"avatar"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.UserID != 0 {
		profileFetch, err := queries.GetUserProfile(request.UserID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if request.Avatar {
			http.ServeFile(w, r, "uploads/"+profileFetch.Avatar)
			return
		}
		responses.SuccussFetch(w, prepareProfile(profileFetch), path)
		return
	}
	users, err := queries.GetAllUsers()
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	bannedUsers, err := queries.GetBannedUsers()
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, map[string]any{
		"users":       users,
		"bannedUsers": bannedUsers,
	}, path)
}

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
