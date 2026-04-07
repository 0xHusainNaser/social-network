package controlPosts

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

func handlePermission(w http.ResponseWriter, r *http.Request) (global.Post, bool) {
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
	return post, true
}

func privacyConvert(privacy string) int {
	if privacy == "private" {
		return 1
	}
	if privacy == "selected_users" {
		return 2
	}
	return 0
}

func isValidPatch(request global.UpdatePostRequest, privacy int, post global.Post) (string, bool) {
	message := "There's no changes"
	if request.Header != "" && !auth.IsValidHeader(request.Header) {
		return "error Content", false
	}
	if request.Body != "" && !auth.IsValidBody(request.Body) {
		return "error body", false
	}
	if request.Privacy != "" && !auth.IsValidPrivacy(request.Privacy) {
		return "error privacy", false
	}

	if request.Header == "" && request.Body == "" && request.Privacy == "" {
		return message, false
	}
	changed := false

	if request.Header != "" && request.Header != post.Header {
		changed = true
	}
	if request.Body != "" && request.Body != post.Body {
		changed = true
	}
	if request.Privacy != "" && (privacy != post.Privacy || privacy == 2) {
		changed = true
	}

	if !changed {
		return message, false
	}

	return "", true
}
