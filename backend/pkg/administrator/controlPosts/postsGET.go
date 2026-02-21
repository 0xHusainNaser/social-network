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
func handleGet(w http.ResponseWriter, r *http.Request) {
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
	if !handlerAdminPermissions(session.UserID, postFetch, request) {
		responses.Forbidden(w, path)
		return
	}
	responses.SuccussFetch(w, postFetch, path)
}

func handlerAdminPermissions(userId int, post global.Post, request global.AdminPostRequest) bool {
	if middleware.IsOwner(userId) {
		return true
	} else if middleware.IsAdmin(userId) {
		if request.Reason == "" || request.ReportID == 0 {
			return false
		}
	} else if middleware.IsModerator(userId) {
		if (request.Reason == "" || request.ReportID == 0) || post.GroupID != 0 {
			return false
		}
	}
	return true
}
