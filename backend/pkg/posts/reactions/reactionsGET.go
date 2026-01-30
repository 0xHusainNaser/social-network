package reactions

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get reactions
//! must one of them be not nil not both
/*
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
