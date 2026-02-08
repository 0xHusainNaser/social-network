package groups

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
)

// edit a group
//	must be an admin or above.
//	{
//		"groupId":1, // not nil
//		"title":"string",
//		"description":"string"
//	}
func handlePatch(w http.ResponseWriter, r *http.Request) {
	reqGroup := global.Group{}
	if err := auth.JsonRequest(w, r, "Groups", &reqGroup); err != nil {
		return
	}

	if reqGroup.GroupID == 0 {
		invalidRequest(w)
		return
	}

	session, _ := middleware.AuthMW(r)
	memberFetch, err := queries.GetGroupMembers(reqGroup.GroupID)
	if err != nil {
		dbError(w, err)
		return
	}

	fetchGroup, err := queries.GetGroup(reqGroup.GroupID)
	if err != nil {
		dbError(w, err)
		return
	}

	if !isAdmin(session.UserID, memberFetch) {
		forbidden(w)
		return
	}

	if reqGroup.Title != "" {
		fetchGroup.Title = reqGroup.Title
	}
	if reqGroup.Description != "" {
		fetchGroup.Description = reqGroup.Description
	}
	trimInputs(&fetchGroup)
	if !isValidNewGroup(fetchGroup) {
		invalidRequest(w)
		return
	}

	err = queries.SetGroupInformation(fetchGroup.GroupID, fetchGroup.OwnerID, fetchGroup.Title, fetchGroup.Description)
	if err != nil {
		dbError(w, err)
		return
	}
	succussOK(w)
}
