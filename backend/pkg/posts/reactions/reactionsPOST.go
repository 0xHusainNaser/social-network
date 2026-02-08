package reactions

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

//add like or dislike
//! must postId or commentId not nil (can't be both filled in same time)
/*	must be able to see the post
	{
		"postId":1,
		"commentId":1,
		"reaction":("like","dislike") //! not nil
	}
*/
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request global.CreateReactionRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if (request.CommentID != 0 && request.PostID != 0) || request.Reaction == "" {
		responses.InvalidRequest(w, path)
		return
	}
	reaction := reactionConvertor(request.Reaction)
	if reaction == -1 {
		responses.InvalidRequest(w, path)
		return
	}
	session, _ := middleware.AuthMW(r)

	if request.PostID != 0 {
		addPostReaction(w, request.PostID, session.UserID, reaction)
		return
	}
	if request.CommentID != 0 {
		addCommentReaction(w, request.CommentID, session.UserID, reaction)
		return
	}
}
