package comments

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Comments"

func CommentsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodPut {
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
	}
	responses.InvalidMethod(w, path)
}
