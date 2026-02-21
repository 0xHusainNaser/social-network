package controlPosts

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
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
	var request global.AdminPostRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	postFetch, err := queries.GetPost(request.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	if !handleAdminPermissions(session.UserID, postFetch, request) {
		responses.Forbidden(w, path)
		return
	}
	if err := queries.DeletePost(request.PostID); err != nil {
		responses.DBError(w, err, path)
	}
	responses.SuccussOK(w, path)
}
