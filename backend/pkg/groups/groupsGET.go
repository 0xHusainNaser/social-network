package groups

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"strconv"
)

func handleGet(w http.ResponseWriter, r *http.Request) {
	owner := r.URL.Query().Get("owner")
	group := r.URL.Query().Get("group")

	if group != "" {
		groupID, err := strconv.Atoi(group)
		if err != nil {
			invalidRequest(w)
			return
		}
		getGroup(w, r, groupID)
	} else if owner != "" {
		ownerID, err := strconv.Atoi(owner)
		if err != nil {
			invalidRequest(w)
			return
		}
		getGroupsByUser(w, r, ownerID)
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
