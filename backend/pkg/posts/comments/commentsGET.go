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
	{
		"commentId":1
	}
*/
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.GetCommentsRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if request.CommentID != 0 && request.PostID == 0 {
		commentFetch, err := queries.GetComment(request.CommentID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if post.PostPrivacyValidator(w, commentFetch.PostID, session.UserID) != nil {
			return
		}
		comment := make([]global.Comment, 0)
		comment = append(comment, commentFetch)
		comment = getCommentReactions(comment)
		responses.SuccussFetch(w, post.PrepareComments(comment)[0], path)
		return
	}
	if request.PostID != 0 && request.CommentID == 0 {
		getPostComments(w, request.PostID, session.UserID)
		return
	}
	responses.InvalidRequest(w, path)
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
