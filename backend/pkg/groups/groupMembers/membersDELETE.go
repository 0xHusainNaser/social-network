package groupmembers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// delete a member of a group
//	must be an admin or above.
//	{
//		"groupId":1, not nil
//		"user":1, not nil
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.Member
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.GroupID == 0 || request.UserID == 0 {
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

	if err := queries.DeleteMember(request.GroupID, request.UserID); err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussOK(w, path)
}
