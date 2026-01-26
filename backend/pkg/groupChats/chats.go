package groupchats

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "GroupChats"

func HandleGroupChats(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		handleGet(w, r)
		return
	} else if r.Method == http.MethodPost {
		handlePost(w, r)
		return
	} else if r.Method == http.MethodDelete {
		handleDelete(w,r)
		return
	} else {
		responses.InvalidMethod(w, path)
	}
	//test
}
