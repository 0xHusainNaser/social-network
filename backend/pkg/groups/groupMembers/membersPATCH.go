package groupmembers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strings"
)

// to change the role of a user
//
//	must be an admin or above in the group
//	{
//		groupId:1,
//		user:1,
//		role:"string" => ("admin", "member")
//	}
//
// info: the target user must not be the owner of the group,
//
//	as the owner role is immutable.
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var request struct {
		GroupID int    `json:"groupId"`
		UserID  int    `json:"userId"`
		Role    string `json:"role"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	request.Role = strings.TrimSpace(strings.ToLower(request.Role))
	if request.GroupID == 0 || request.UserID == 0 || !IsValidPromotionRole(request.Role) {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	membersFetch, err := queries.GetGroupMembers(request.GroupID)

	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !IsAdmin(session.UserID, membersFetch) || IsOwner(request.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	if !IsMember(request.UserID, membersFetch) {
		responses.InvalidRequest(w, path)
		return
	}

	if err := queries.SetMemberRole(request.GroupID, request.UserID, request.Role); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
