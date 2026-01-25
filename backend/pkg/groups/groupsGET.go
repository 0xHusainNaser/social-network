package groups

import (
	"net/http"
	"strconv"
)

func handleGet(w http.ResponseWriter, r *http.Request) {
	owner := r.URL.Query().Get("ownerId")
	group := r.URL.Query().Get("groupId")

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
	
}

func getGroupsByUser(w http.ResponseWriter, r *http.Request, ownerID int) {

}

func getAllGroups(w http.ResponseWriter, r *http.Request) {

}

func invalidRequest(w http.ResponseWriter) {

}
