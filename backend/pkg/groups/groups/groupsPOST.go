package groups

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to create a group
//
//	{
//		"title":"string", // not nil
//		"description":"string" // not nil
//	}
func handlePost(w http.ResponseWriter, r *http.Request) {
	group := global.Group{}
	if err := auth.JsonRequest(w, r, "Groups", &group); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	group.OwnerID = session.UserID

	trimInputs(&group)
	if !isValidNewGroup(group) {
		responses.InvalidRequest(w, path)
		return
	}

	err := queries.SetNewGroup(group.OwnerID, group.Title, group.Description)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussCreated(w, path)
}
