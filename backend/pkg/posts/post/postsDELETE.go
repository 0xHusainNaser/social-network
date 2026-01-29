package post

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

//delete one post
/*
	{
		postId:1
	}
*/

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
		if !groupmembers.IsOwner(session.UserID, membersFetch) {
			responses.Forbidden(w, path)
			return
		}
	} else {
		if post.UserID != session.UserID {
			responses.Forbidden(w, path)
			return
		}
	}
	if err = queries.DeletePost(request.PostId); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
