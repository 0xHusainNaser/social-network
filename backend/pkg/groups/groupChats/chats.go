package groupchats

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "GroupChats"

func HandleGroupChats(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodPut:
		handleGet(w, r)
	case http.MethodPost:
		handlePost(w, r)
	case http.MethodDelete:
		handleDelete(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}
