package groups

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
)

// get all groups
//
//	{
//		// nil
//	}
//
// get a group by its id
//
//	{
//			"groupId":1 // not nil
//	}
//
// get all groups made by a user
//
//	{
//			"ownerId":1
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.Group
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	owner := request.OwnerID
	group := request.GroupID

	if group != 0 {
		getGroup(w, r, group)
	} else if owner != 0 {
		getGroupsByUser(w, r, owner)
	} else {
		getAllGroups(w, r)
	}
}

func getGroup(w http.ResponseWriter, r *http.Request, groupID int) {
	group, err := queries.GetGroup(groupID)
	if err != nil {
		dbError(w, err)
		return
	}
	succussFetch(w, []global.Group{group})
}

func getGroupsByUser(w http.ResponseWriter, r *http.Request, ownerID int) {
	groups, err := queries.GetGroupByUser(ownerID)
	if err != nil {
		dbError(w, err)
		return
	}
	succussFetch(w, groups)
}

func getAllGroups(w http.ResponseWriter, r *http.Request) {
	groups, err := queries.GetAllGroups()
	if err != nil {
		dbError(w, err)
		return
	}
	succussFetch(w, groups)
}
