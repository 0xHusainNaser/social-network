package groups

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
)

// delete a group by its id
// must be the owner of the group.
//	{
//			"groupId":1 // not nil
//	}
//
// delete all groups made by a user
//
//	{
//			"ownerId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	reqGroup := global.Group{}
	if err := auth.JsonRequest(w, r, "Groups", &reqGroup); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)
	if reqGroup.GroupID != 0 {
		fetchGroup, err := queries.GetGroup(reqGroup.GroupID)
		if err != nil {
			dbError(w, err)
			return
		}
		if session.UserID != fetchGroup.OwnerID {
			forbidden(w)
			return
		}
		err = queries.DeleteGroup(fetchGroup.GroupID)
		if err != nil {
			dbError(w, err)
			return
		}
	} else if reqGroup.OwnerID != 0 {
		if session.UserID != reqGroup.OwnerID {
			forbidden(w)
			return
		}
		err := queries.DeleteGroupByUser(session.UserID)
		if err != nil {
			dbError(w, err)
			return
		}
	} else {
		invalidRequest(w)
		return
	}
	succussOK(w)
}
