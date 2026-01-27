package groupmembers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// {
// 	groupId:1,
// 	user:1,
// 	role:"admin"
// }

func handlePatch(w http.ResponseWriter, r *http.Request) {
	var request global.Member
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.GroupID == 0 || request.UserID == 0 || !isValidPromotionRole(request.Role) {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	membersFetch, err := queries.GetGroupMembers(request.GroupID)

	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !isAdmin(session.UserID, membersFetch) || isOwner(request.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	if !isMember(request.UserID, membersFetch) {
		responses.InvalidRequest(w,path)
		return
	}

	if err := queries.SetMemberRole(request.GroupID, request.UserID, request.Role); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
