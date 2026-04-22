package admin_messages

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Admin-Messages"

func HandlerAdminMessages(w http.ResponseWriter, r *http.Request) {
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
