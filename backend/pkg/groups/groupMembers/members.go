package groupmembers

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "GroupMembers"

func HandleMembers(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		handleGet(w, r)
		return
	} else if r.Method == http.MethodPost {
		handlePost(w, r)
		return
	} else if r.Method == http.MethodPatch {
		handlePatch(w, r)
		return
	} else if r.Method == http.MethodDelete {
		handleDelete(w, r)
		return
	} else {
		responses.InvalidMethod(w, path)
	}
}
