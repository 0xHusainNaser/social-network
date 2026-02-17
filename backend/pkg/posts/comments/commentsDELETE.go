package comments

import (
	"net/http"
	"os"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// Delete comment
// must be the commenter.
//
//	{
//		"commentId":1
//	}
//
// ? if it was a comment on a group post, shouldn't group admins be able to delete it? [yes, anwar: Done]
//
// ? even if not, shouldn't the post author be able to delete comments on his post? [yes, anwar: Done
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.DeleteCommentRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	commentFetch, err := queries.GetComment(request.CommentId)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	postFetch, err := queries.GetPost(commentFetch.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	if postFetch.GroupID != 0 {
		groupMemberFetch, err := queries.GetGroupMembers(postFetch.GroupID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if commentFetch.UserID != session.UserID && postFetch.UserID != session.UserID && !groupmembers.IsAdmin(session.UserID, groupMemberFetch) {
			responses.Forbidden(w, path)
			return
		}
	} else {
		if commentFetch.UserID != session.UserID && postFetch.UserID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
	}
	if err = queries.DeleteComment(request.CommentId); err != nil {
		responses.DBError(w, err, path)
		return
	}
	if commentFetch.Image != "" {
		err := os.Remove("uploads/" + commentFetch.Image)
		if err != nil {
			responses.InternalError(w, err, path)
			return
		}
	}
	responses.SuccussOK(w, path)
}
