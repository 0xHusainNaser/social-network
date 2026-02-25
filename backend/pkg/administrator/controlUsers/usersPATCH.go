package controlUsers

import (
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
	{
		"userId":1,
		"role":("owner","admin","user")
	}
*/
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserID int    `json:"userId"`
		Role   string `json:"role"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	roles := []string{global.OwnerRole, global.AdminRole, global.ModeratorRole, global.UserRole}
	if request.UserID == 0 || request.Role == "" || !slices.Contains(roles, request.Role) {
		responses.InvalidRequest(w, path)
		return
	}
	session, _ := middleware.AuthMW(r)

	if !middleware.IsAdmin(session.UserID) {
		responses.Forbidden(w, path)
		return
	}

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

	if targetUserRole == editorUserRole {
		responses.Forbidden(w, path)
		return
	}

	if (editorUserRole == global.AdminRole) && (request.Role != global.ModeratorRole && request.Role != global.UserRole) {
		responses.Forbidden(w, path)
		return
	}

	if err := queries.UpdateUserRole(request.UserID, request.Role); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
