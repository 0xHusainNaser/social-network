package users

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
!must use only one

Get All posible users

	{
		nil
	}

Get userId

	{
		"ussername":"username"
	}

Get username

	{
		"userId":1
	}
*/
func GetUsers(w http.ResponseWriter, r *http.Request) {
	const quickPath = "Users"
	if r.Method != http.MethodPut {
		responses.InvalidMethod(w, quickPath)
		return
	}
	var request struct {
		UserID   int    `json:"userId"`
		Username string `json:"username"`
	}
	if err := auth.JsonRequest(w, r, quickPath, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if request.UserID == 0 && request.Username == "" {
		usersFetch, err := queries.GetUsersIdAndNames(session.UserID)
		if err != nil {
			responses.DBError(w, err, quickPath)
			return
		}
		blockersFetch, err := queries.GetBlockers(session.UserID)
		if err != nil {
			responses.DBError(w, err, quickPath)
			return
		}
		for key := range blockersFetch {
			delete(usersFetch, key)
		}
		blockingFetch, err := queries.GetBlockings(session.UserID)
		if err != nil {
			responses.DBError(w, err, quickPath)
			return
		}
		for key := range blockingFetch {
			delete(usersFetch, key)
		}
		responses.SuccussFetch(w, usersFetch, quickPath)
		return
	}
	if request.UserID != 0 && request.Username == "" {
		username, err := queries.GetUsernameByID(request.UserID)
		if err != nil {
			responses.DBError(w, err, quickPath)
			return
		}
		responses.SuccussFetch(w, username, quickPath)
		return
	}
	// if request.Username != "" && request.UserID == 0 {
	// 	userID, err := queries.GetUserIdByUsername(request.Username)
	// 	if err != nil {
	// 		responses.DBError(w, err, quickPath)
	// 		return
	// 	}
	// 	responses.SuccussFetch(w, userID, quickPath)
	// }
	responses.InvalidRequest(w, quickPath)
}
