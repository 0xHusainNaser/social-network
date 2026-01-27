package groupmembers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/responses"
)

// {
//     "groupId":1,
//     "userId":1
// }

func handleGet(w http.ResponseWriter, r *http.Request) {
	var memberReq global.Member
	if err := auth.JsonRequest(w, r, path, &memberReq); err != nil {
		return
	}

	if memberReq.GroupID != 0 && memberReq.UserID != 0 {
		getMember(w, r, memberReq)
	} else if memberReq.GroupID != 0 {
		getGroupMembers(w,r,memberReq)
	} else if memberReq.UserID != 0 {
		getMemberships(w,r,memberReq)
	} else {
		responses.InvalidMethod(w, path)
	}
}

func getMember(w http.ResponseWriter, r *http.Request, memberReq global.Member) {
	member, err := queries.GetMember(memberReq.GroupID, memberReq.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, member, path)
}

func getGroupMembers(w http.ResponseWriter, r *http.Request, memberReq global.Member) {
	members, err := queries.GetGroupMembers(memberReq.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, members, path)
}

func getMemberships(w http.ResponseWriter, r *http.Request, memberReq global.Member) {
	members, err := queries.GetMemberships(memberReq.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, members, path)
}
