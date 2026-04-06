package controlComments

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/responses"
)

/*
	{
		"reportId":0,
		"commentId":0,
		"reason":"",
	}
*/
func handleGet(w http.ResponseWriter, r *http.Request) {
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	comment, ok := handlePermession(w, r)
	if !ok {
		return
	}
	responses.SuccussFetch(w, comment, path)
}
