package controlUsers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

//! NEED TO FIX

/*
	{
		"userId":1,
		"ban":(true) //! if what to ban th user must be otherwise not important
	}
*/
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserID int  `json:"userId"`
		Ban    bool `json:"ban"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, err := middleware.AuthMW(r)
	requesterRole, err := queries.GetUserRole(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if requesterRole == global.ModeratorRole {
		responses.Forbidden(w, path)
		return
	}
	userDeleteRole, err := queries.GetUserRole(request.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if userDeleteRole == global.OwnerRole {
		responses.InvalidRequest(w, path)
		return
	}
	if request.Ban {
		email, err := queries.GetUserEmail(request.UserID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if err := queries.BanUser(email, session.UserID); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}
	if err := queries.DeleteUser(request.UserID); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
