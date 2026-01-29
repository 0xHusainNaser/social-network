package comments

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// Delete comment
/*
	{
		commentId:1
	}
*/

func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.DeleteCommentRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	commentFeth, err := queries.GetComment(request.CommentId)
	if err != nil {
		log.Printf(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	if commentFeth.UserID != session.UserID {
		responses.Forbidden(w, path)
		return
	}
	if err = queries.DeleteComment(request.CommentId); err != nil {
		log.Printf(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
