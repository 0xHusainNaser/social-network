package admin_users

import (
	"net/http"
	"social-network/pkg/responses"
)

// i didn't notice that you have made controlUsers before doing this.

const path = "AdminUsers"

func HandlerAdminUsers(w http.ResponseWriter, r *http.Request) {

	switch r.Method {
	case http.MethodPut:
		handleGet(w, r)
	// case http.MethodPost:
	// 	handlePost(w, r)
	// case http.MethodPatch:
	// 	handlePatch(w, r)
	// case http.MethodDelete:
	// 	handleDelete(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}
