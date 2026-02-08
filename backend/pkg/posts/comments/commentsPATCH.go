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

// update comment
/*	must be the commenter
	{
		commentId:1,
		body:""
	}
*/
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var request global.UpdateCommentRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	commentFetch, err := queries.GetComment(request.CommentId)
	if err != nil {
		log.Printf(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	if commentFetch.UserID != session.UserID {
		responses.Forbidden(w, path)
		return
	}
	//! validate comment
	if len(request.Body) > 50 {
		responses.InvalidRequest(w, path)
		return
	}
	if err = queries.UpdateComment(request.CommentId, request.Body); err != nil {
		log.Printf(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
