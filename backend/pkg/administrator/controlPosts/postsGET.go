package controlPosts

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/responses"
)

/*
	{
		"reportId":0,
		"postId":0,
		"reason":"",
	}
*/

func handleGet(w http.ResponseWriter, r *http.Request) {
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	post, ok := hanldePermission(w, r)
	if !ok {
		return
	}
	responses.SuccussFetch(w, post, path)
}
