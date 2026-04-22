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
		responses.Forbidden(w, path)
		return
	}
	switch r.Method {
	case http.MethodPut:
		handleGet(w, r)
	case http.MethodPatch:
		handlePatch(w, r)
	case http.MethodDelete:
		handleDelete(w, r)
	case http.MethodPost:
		handlePost(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}
