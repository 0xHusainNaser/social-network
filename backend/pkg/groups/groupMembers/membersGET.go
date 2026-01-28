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
//	{
//		"groupId":1,
//		"userId":1
//	}
//
// get all members of a group
//
//	{
//		"groupId":1
//	}
//
// get all groups a user is in
//
//	{
//		"userId":1 (him self)
//	}
//
// or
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
	} else {
		getMemberships(w, r, memberReq)
	}
}

func getMember(w http.ResponseWriter, r *http.Request, memberReq global.Member) {

	member, err := queries.GetMember(memberReq.GroupID, memberReq.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	//if the user is not a member of the group requested forbid him
	members, err := queries.GetGroupMembers(member.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	sessions, _ := middleware.AuthMW(r)
	if !IsMember(sessions.UserID, members) {
		responses.Forbidden(w, path)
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

func getMemberships(w http.ResponseWriter, r *http.Request, request global.Member) {
	session, _ := middleware.AuthMW(r)

	if request.UserID != 0 && request.UserID != session.UserID {
		responses.Forbidden(w, path)
		return
	}

	members, err := queries.GetMemberships(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, members, path)
}
