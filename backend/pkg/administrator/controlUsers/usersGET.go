package controlUsers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/responses"
)

/*
!get specific user

	{
		"userId":1
	}

!get all users

	{}
*/
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserID int `json:"userId"`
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
		responses.SuccussFetch(w, profileFetch, path)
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
