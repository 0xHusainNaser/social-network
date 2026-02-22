package controlPosts

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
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
	var request struct {
		ReportID int    `json:"reportId"`
		PostID   int    `json:"postId"`
		Reason   string `json:"reason"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.PostID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	post, err := queries.GetPost(request.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) && post.GroupID != 0 {
		responses.Forbidden(w, path)
		return
	}
	if !middleware.IsOwner(session.UserID) {
		if request.ReportID == 0 && request.Reason == "" {
			responses.InvalidRequest(w, path)
			return
		}
		if request.ReportID != 0 {
			if _, err := queries.GetReport(request.ReportID); err != nil {
				responses.DBError(w, err, path)
				return
			}
		}
	}
	if err = queries.DeletePost(request.PostID); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
