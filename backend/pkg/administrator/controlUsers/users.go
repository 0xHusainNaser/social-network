package controlUsers

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

const path = "Admin-Users"

func ControlUsersHandler(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	role, err := queries.GetUserRole(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if role == global.UserRole {
		responses.Forbidden(w,path)
		return
	}
	if r.Method == http.MethodGet {
		handleGet(w, r)
		return
	} else if r.Method == http.MethodPatch {
		handlePatch(w, r)
		return
	} else if r.Method == http.MethodDelete {
		handleDelete(w, r)
		return
	}
	responses.InvalidMethod(w, path)
}
