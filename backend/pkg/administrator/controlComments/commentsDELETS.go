package controlComments

import (
	"net/http"
	"os"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/responses"
)

/*
	{
		"reportId":0,
		"commentId":0,
		"reason":"",
	}
*/
func handleDelete(w http.ResponseWriter, r *http.Request) {
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	comment, ok := handlePermession(w, r)
	if !ok {
		return
	}
	if err := queries.DeleteComment(request.CommentID); err != nil {
		responses.DBError(w, err, path)
		return
	}
	if comment.Image != "" {
		err := os.Remove("uploads/" + comment.Image)
		if err != nil {
			responses.InternalError(w, err, path)
			return
		}
	}
	responses.SuccussOK(w, path)
}
