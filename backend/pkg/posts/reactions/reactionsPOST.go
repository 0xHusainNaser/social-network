package reactions

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

//add like or dislike
//! must postid or commentid not nil (can't be both filled in same time)
/*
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

func reactionConvertor(reaction string) int {
	if reaction == "like" {
		return 1
	}
	if reaction == "dislike" {
		return 2
	}
	return -1
}

func isFollower(userID int, followers map[int]string) bool {
	for id, _ := range followers {
		if userID == id {
			return true
		}
	}
	return false
}
