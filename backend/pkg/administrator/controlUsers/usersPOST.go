package controlUsers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"time"
)

/*
	{
		"userId":1,
		"expiry":"2026-02-26T15:04:05Z"
	}
*/
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserID int        `json:"userId"`
		Expiry *time.Time `json:"expiry"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.Expiry != nil {
		if request.Expiry.Before(time.Now()) {
			responses.InvalidRequest(w, path)
			return
		}
	}

	targetUserEmail, err := queries.GetUserEmail(request.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	editorUserRole, err := queries.GetUserRole(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	targetUserRole, err := queries.GetUserRole(request.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if targetUserRole == global.OwnerRole {
		responses.Forbidden(w, path)
		return
	}

	if targetUserRole == editorUserRole || editorUserRole == global.ModeratorRole {
		responses.Forbidden(w, path)
		return
	}

	isBanned, err := queries.IsBanned(targetUserEmail)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if isBanned {
		// unbanned
		if err = queries.UnBanUser(targetUserEmail); err != nil {
			responses.DBError(w, err, path)
			return
		}
	} else {
		// ban
		if err = queries.BanUser(targetUserEmail, request.Expiry); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}
	responses.SuccussCreated(w, path)
}
