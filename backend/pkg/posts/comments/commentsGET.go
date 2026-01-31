package comments

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/responses"
)

// get post comments
/*
	{
		"postId":1
	}
*/

func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.GetCommentsRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.PostID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	getPostComments(w, request.PostID)
}

func getPostComments(w http.ResponseWriter, postId int) {
	comments, err := queries.GetPostComments(postId)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	comments = getCommentReactions(comments)
	responses.SuccussFetch(w, comments, path)
}

func getCommentReactions(comments []global.Comment) []global.Comment {
	for i := range comments {
		reactions, _ := queries.GetCommentReactions(comments[i].ID)
		comments[i].Reactions = reactions
	}
	return comments
}
