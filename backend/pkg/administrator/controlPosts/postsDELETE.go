package controlPosts

import (
	"net/http"
	"os"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/responses"
)

/*
	{
		"reportId":0,
		"postId":0,
		"reason":"",
	}
*/
func handleDelete(w http.ResponseWriter, r *http.Request) {
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	post, ok := handlePermission(w, r)
	if !ok {
		return
	}
	if err := queries.DeletePost(request.PostID); err != nil {
		responses.DBError(w, err, path)
		return
	}
	if post.Image != "" {
		err := os.Remove("uploads/" + post.Image)
		if err != nil {
			responses.InternalError(w, err, path)
			return
		}
	}
	var err error
	post.Comment, err = queries.GetPostComments(request.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return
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


