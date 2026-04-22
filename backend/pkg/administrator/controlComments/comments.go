package controlComments

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

const path = "Admin-Comments"

var request struct {
	ReportID  int    `json:"reportId"`
	CommentID int    `json:"commentId"`
	Reason    string `json:"reason"`
}

func ControlPostsHandler(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	role, err := queries.GetUserRole(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if role == global.UserRole {
		responses.Forbidden(w, path)
		return
	}
	switch r.Method {
	case http.MethodPut:
		handleGet(w, r)
	case http.MethodPatch:
		handlePatch(w, r)
	case http.MethodDelete:
		handleDelete(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}

func handlePermession(w http.ResponseWriter, r *http.Request) (global.Comment, bool) {
	if request.CommentID == 0 {
		log.Println("rtt")
		responses.InvalidRequest(w, path)
		return global.Comment{}, false
	}
	comment, err := queries.GetComment(request.CommentID)
	if err != nil {
		responses.DBError(w, err, path)
		return global.Comment{}, false
	}
	postFetch, err := queries.GetPost(comment.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return global.Comment{}, false
	}
	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) && postFetch.GroupID != 0 {
		responses.Forbidden(w, path)
		return global.Comment{}, false
	}

	if request.ReportID == 0 && request.Reason == "" {
		responses.InvalidRequest(w, path)
		return global.Comment{}, false
	}
	if request.ReportID != 0 {
		if _, err := queries.GetReport(request.ReportID); err != nil {
			responses.DBError(w, err, path)
			return global.Comment{}, false
		}
	}
	return comment, true
}
