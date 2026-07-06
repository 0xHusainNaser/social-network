package reactions

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/posts/comments"
	"social-network/pkg/responses"
)

// get reactions
//! must one of them be not nil not both
/* must be able to see the post in the first place
	{
		"postId";1,
		"commentId";1
	}
*/
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.GetReactionRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if (request.PostID == 0 && request.CommentID == 0) || (request.PostID != 0 && request.CommentID != 0) {
		responses.InvalidRequest(w, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	if request.PostID != 0 {
		getPostReactions(w, request.PostID, session.UserID)
		return
	}
	if request.CommentID != 0 {
		getCommentReactions(w, request.CommentID, session.UserID)
		return
	}

}

func getPostReactions(w http.ResponseWriter, postId, userId int) {
	if err := PostPrivacyValidator(w, postId, userId); err != nil {
		return
	}
	reactions, err := queries.GetPostReactions(postId, userId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, reactions, path)
}

func getCommentReactions(w http.ResponseWriter, commentId, userId int) {
	if err := comments.CommentPrivacyValidator(w, commentId, userId); err != nil {
		return
	}
	reactions, err := queries.GetCommentReactions(commentId, userId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, reactions, path)
}
