package controlUsers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
	{
		"userId":1,
		"expiry" "" //! need to fix to know what's the input
	}
*/
func handlePut(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserID int    `json:"userId"`
		Expiry string `json:"expiry"` //! need to check it
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	userEmail, err := queries.GetUserEmail(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	isBanned, err := queries.IsBanned(userEmail)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if isBanned {
		// unbanned
		if err = queries.UnBanUser(userEmail); err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else {
		// ban
		if err = queries.BanUser(userEmail, request.Expiry); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}
	responses.SuccussCreated(w, path)
}
