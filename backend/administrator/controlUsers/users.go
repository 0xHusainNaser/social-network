package controlUsers

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Admin-Users"

func ControlUsersHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		handleGet(w, r)
		return
	} else if r.Method == http.MethodPatch {
		handlePatch(w, r)
		return
	} else if r.Method == http.MethodDelete {
		handleDelete(w, r)
		return
	}
	responses.InvalidMethod(w, path)
}
