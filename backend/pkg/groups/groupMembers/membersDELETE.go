package groupmembers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// delete a member of a group
//
//	must be an admin or above.
//	{
//		"groupId":1, not nil
//		"user":1
//	}
//
// info: if userId is nil, the user will leave the group - no need to be an admin for that -
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		GroupID int `json:"groupId"`
		UserID  int `json:"userId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.GroupID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	if request.UserID == 0 {
		request.UserID = session.UserID
	}

	members, err := queries.GetGroupMembers(request.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if request.UserID != session.UserID && !IsAdmin(session.UserID, members) && IsOwner(request.UserID, members) {
		responses.Forbidden(w, path)
		return
	}

	if !IsMember(request.UserID, members) {
		responses.InvalidRequest(w, path)
		return
	}

	if queries.DeleteMember(request.GroupID, request.UserID) != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussOK(w, path)
}
