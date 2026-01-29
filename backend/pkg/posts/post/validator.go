package post

import (
	"social-network/pkg/auth"
	"social-network/pkg/global"
)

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
	if request.Privacy != "" && privacy != post.Privacy {
		changed = true
	}

	if !changed {
		return message, false
	}

	return "", true
}
