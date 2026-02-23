package controlComments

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
		"commentId":0,
		"reason":"",
	}
*/
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ReportID  int    `json:"reportId"`
		CommentID int    `json:"commentId"`
		Reason    string `json:"reason"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.CommentID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	comment, err := queries.GetComment(request.CommentID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	postFetch, err := queries.GetPost(comment.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) && postFetch.GroupID != 0 {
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
	if err = queries.DeleteComment(request.CommentID); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
