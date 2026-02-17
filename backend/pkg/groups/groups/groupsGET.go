package groups

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/responses"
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
//			"groupId":1
//	}
//
// get all groups made by a user
//
//	{
//			"ownerId":1
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		GroupID int `json:"groupId"`
		OwnerID int `json:"ownerId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.GroupID != 0 && request.OwnerID != 0 {
		responses.InvalidRequest(w, path)
		return
	}

	if request.GroupID != 0 {
		getGroup(w, r, request.GroupID)
	} else if request.OwnerID != 0 {
		getGroupsByUser(w, r, request.OwnerID)
	} else {
		getAllGroups(w, r)
	}
}

func getGroup(w http.ResponseWriter, r *http.Request, groupID int) {
	group, err := queries.GetGroup(groupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, group, path)
}

func getGroupsByUser(w http.ResponseWriter, r *http.Request, ownerID int) {
	groups, err := queries.GetGroupByUser(ownerID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, groups, path)
}

func getAllGroups(w http.ResponseWriter, r *http.Request) {
	groups, err := queries.GetAllGroups()
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, groups, path)
}
