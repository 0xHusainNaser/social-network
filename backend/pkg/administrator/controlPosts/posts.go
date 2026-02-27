package controlPosts

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

const path = "Admin-Posts"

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
	case http.MethodGet:
		handleGet(w, r)
	case http.MethodPatch:
		handlePatch(w, r)
	case http.MethodDelete:
		handleDelete(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}

var request struct {
	ReportID int    `json:"reportId"`
	PostID   int    `json:"postId"`
	Reason   string `json:"reason"`
}

func hanldePermission(w http.ResponseWriter, r *http.Request) (global.Post, bool) {
	if request.PostID == 0 {
		responses.InvalidRequest(w, path)
		return global.Post{}, false
	}
	post, err := queries.GetPost(request.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return global.Post{}, false
	}
	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) && post.GroupID != 0 {
		responses.Forbidden(w, path)
		return global.Post{}, false
	}
	if !middleware.IsOwner(session.UserID) {
		if request.ReportID == 0 && request.Reason == "" {
			responses.InvalidRequest(w, path)
			return global.Post{}, false
		}
		if request.ReportID != 0 {
			if _, err := queries.GetReport(request.ReportID); err != nil {
				responses.DBError(w, err, path)
				return global.Post{}, false
			}
		}
	}
	return post, true
}
