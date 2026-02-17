package groups

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// delete a group by its id
// must be the owner of the group.
//
//	{
//			"groupId":1 // not nil
//	}
//
func handleDelete(w http.ResponseWriter, r *http.Request) {
	reqGroup := global.Group{}
	if err := auth.JsonRequest(w, r, "Groups", &reqGroup); err != nil {
		return
	}

	if reqGroup.GroupID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	fetchGroup, err := queries.GetGroup(reqGroup.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if session.UserID != fetchGroup.OwnerID {
		responses.Forbidden(w, path)
		return
	}

	err = queries.DeleteGroup(fetchGroup.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	
	responses.SuccussOK(w, path)
}
