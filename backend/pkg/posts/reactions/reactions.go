package reactions

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Reactions"

func ReactionsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodPut {
		handleGet(w, r)
		return
	} else if r.Method == http.MethodPost {
		handlePost(w, r)
		return
	}
	responses.InvalidMethod(w, path)
}
