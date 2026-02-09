package comments

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/posts/post"
	"social-network/pkg/responses"
)

// get post comments
/*	must be able to see the post in the first place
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
	session, _ := middleware.AuthMW(r)
	getPostComments(w, request.PostID, session.UserID)
}

func getPostComments(w http.ResponseWriter, postId, userId int) {
	postFetch, err := queries.GetPost(postId)
	if post.PostPrivacyValidator(w, postId, userId) != nil {
		return
	}

	comments, err := queries.GetPostComments(postId)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if postFetch.GroupID != 0 {
		comments, err = checkForBlockedComments(comments, userId)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
	}

	comments = getCommentReactions(comments)
	responses.SuccussFetch(w, post.PrepareComments(comments), path)
}

func getCommentReactions(comments []global.Comment) []global.Comment {
	for i := range comments {
		reactions, _ := queries.GetCommentReactions(comments[i].ID)
		comments[i].Reactions = reactions
	}
	return comments
}
