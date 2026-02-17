package groups

import (
	"net/http"
	"social-network/pkg/responses"
	"social-network/pkg/responses"
)

const path = "Groups"

func GroupsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		handleGet(w, r)
	} else if r.Method == http.MethodPost {
		handlePost(w, r)
	} else if r.Method == http.MethodPatch {
		handlePatch(w, r)
	} else if r.Method == http.MethodDelete {
		handleDelete(w, r)
	} else {
		responses.InvalidMethod(w, path)
		responses.InvalidMethod(w, path)
	}
}
