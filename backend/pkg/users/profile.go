package users

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Profile"

func ProfileHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodPut {
		handleGet(w, r)
	} else if r.Method == http.MethodPatch {
		handlePatch(w, r)
	} else if r.Method == http.MethodDelete {
		handleDelete(w, r)
	} else {
		responses.InvalidMethod(w, path)
	}
}
