package post

import (
	"log"
	"net/http"
	"os"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// delete one post
//
//	{
//		"postId":1
//	}
//
// if it was normal post, only the author of the post can delete the post
//
// if it was a group post, the author and all admins in the group, can delete the post.
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.DeletePostRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	post, err := queries.GetPost(request.PostId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	if post.GroupID != 0 {
		membersFetch, err := queries.GetGroupMembers(post.GroupID)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return
		}
		// ? maybe make admins able to delete posts? not only owners? [done]
		// ? and make the user him self able to delete a his own post? [done]
		if !groupmembers.IsAdmin(session.UserID, membersFetch) && post.UserID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
	} else {
		if post.UserID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
	}
	post.Comment, err = queries.GetPostComments(post.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if err = queries.DeletePost(request.PostId); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	if post.Image != "" {
		err = os.Remove("uploads/" + post.Image)
		if err != nil {
			responses.InternalError(w, err, path)
			return
		}
	}

	if err = deleteCommentsImage(post.Comment); err != nil {
		responses.InternalError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}

func deleteCommentsImage(comments []global.Comment) error {
	for _, comment := range comments {
		if comment.Image != "" {
			err := os.Remove("uploads/" + comment.Image)
			if err != nil {
				return err
			}
		}
	}
	return nil
}
