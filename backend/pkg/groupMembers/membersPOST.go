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
// 	"groupId":1,
// 	"userId":1,
// }

// var roles = []string{"owner","admin","member"}

var DefaultRole = "member"

func handlePost(w http.ResponseWriter, r *http.Request) {
	var memberReq global.Member
	if err := auth.JsonRequest(w, r, path, &memberReq); err != nil {
		return
	}

	if memberReq.GroupID == 0 || memberReq.UserID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	membersFetch, err := queries.GetGroupMembers(memberReq.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !IsAdmin(session.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	err = queries.SetGroupMember(memberReq.GroupID, memberReq.UserID, DefaultRole)

	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussCreated(w, path)
}
