package post

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Posts"

func PostsHandler(w http.ResponseWriter, r *http.Request) {

	switch r.Method {
	case http.MethodPut:
		handleGet(w, r)
		return
	case http.MethodPost:
		handlePost(w, r)
		return
	case http.MethodPatch:
		handlePatch(w, r)
		return
	case http.MethodDelete:
		handleDelete(w, r)
		return
	}
	responses.InvalidMethod(w, path)

}
