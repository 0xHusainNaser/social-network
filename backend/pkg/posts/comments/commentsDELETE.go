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
// must be the commenter.
// 	{
// 		commentId:1
// 	}
// ? if it was a comment on a group post, shouldn't group admins be able to delete it?
//
// ? even if not, shouldn't the post author be able to delete comments on his post?
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.DeleteCommentRequest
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
	if err = queries.DeleteComment(request.CommentId); err != nil {
		log.Printf(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
