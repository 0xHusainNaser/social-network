package groups

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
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
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	memberFetch, err := queries.GetGroupMembers(reqGroup.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	fetchGroup, err := queries.GetGroup(reqGroup.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !isAdmin(session.UserID, memberFetch) {
		responses.Forbidden(w, path)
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
		responses.InvalidRequest(w, path)
		return
	}

	err = queries.SetGroupInformation(fetchGroup.GroupID, fetchGroup.OwnerID, fetchGroup.Title, fetchGroup.Description)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
