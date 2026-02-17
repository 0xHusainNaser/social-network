package groupmembers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get group member information
//
//	must be in the group
//	{
//		"groupId":1,
//		"userId":1
//	}
//
// get all members of a group
//
//	must be in the group
//	{
//		"groupId":1
//	}
//
// get all groups the user him self is in
//
//	{
//			// nil
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var memberReq global.Member
	if err := auth.JsonRequest(w, r, path, &memberReq); err != nil {
		return
	}

	if memberReq.GroupID != 0 && memberReq.UserID != 0 {
		getMember(w, r, memberReq)
	} else if memberReq.GroupID != 0 {
		getGroupMembers(w, r, memberReq)
	} else if memberReq.UserID == 0 { // group id is nil
		getMemberships(w, r)
	} else {
		responses.InvalidRequest(w, path)
	}
}

func getMember(w http.ResponseWriter, r *http.Request, memberReq global.Member) {
	//if the user is not a member of the group requested forbid him
	members, err := queries.GetGroupMembers(memberReq.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	sessions, _ := middleware.AuthMW(r)
	if !IsMember(sessions.UserID, members) {
		responses.Forbidden(w, path)
		return
	}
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

	session, _ := middleware.AuthMW(r)
	if !IsMember(session.UserID, members) {
		responses.Forbidden(w, path)
		return
	}

	responses.SuccussFetch(w, members, path)
}

func getMemberships(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)

	members, err := queries.GetMemberships(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, members, path)
}
