package controlPosts

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/global"
	"social-network/pkg/responses"
)

/*
	{
		report: {"reportId":0,"postId":0,"reason":""},
		post:{global.UpdatePostRequest}
	}
*/
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var reportAndPatch struct {
		Report struct {
			ReportID int    `json:"reportId"`
			PostID   int    `json:"postId"`
			Reason   string `json:"reason"`
		} `json:"report"`
		Post global.UpdatePostRequest `json:"post"`
	}
	if err := auth.JsonRequest(w, r, path, &reportAndPatch); err != nil {
		return
	}
	// request.ReportID = reportAndPatch.Report.ReportID
	// request.PostID = reportAndPatch.Report.PostID
	// request.Reason = reportAndPatch.Report.Reason
	_, ok := hanldePermission(w, r)
	if !ok {
		return
	}
	// patchRequest := global.UpdatePostRequest{
	// 	PostID:          reportAndPatch.Post.PostID,
	// 	Header:          reportAndPatch.Post.Header,
	// 	Body:            reportAndPatch.Post.Body,
	// 	Privacy:         reportAndPatch.Post.Privacy,
	// 	SelectedUsersID: reportAndPatch.Post.SelectedUsersID,
	// }

	// patch(w, patchRequest)
	responses.SuccussOK(w, path)
}

// func patch(w http.ResponseWriter, patchRequest global.UpdatePostRequest) {
// 	post, err := queries.GetPost(patchRequest.PostID)
// 	if err != nil {
// 		responses.DBError(w, err, path)
// 		return
// 	}

// 	if len(patchRequest.SelectedUsersID) != 0 {
// 		if err = queries.CheckIfUsers(patchRequest.SelectedUsersID); err != nil {
// 			responses.DBError(w, err, path)
// 			return
// 		}
// 		allowedUsers, err := queries.GetSelectedUsers(patchRequest.PostID)
// 		if err != nil {
// 			return
// 		}
// 		slices.Sort(patchRequest.SelectedUsersID)
// 		slices.Sort(allowedUsers)
// 		if slices.Equal(patchRequest.SelectedUsersID, allowedUsers) {
// 			responses.InvalidRequest(w, path)
// 			return
// 		}
// 		patchRequest.Privacy = "selected_users"
// 	}
// 	privacy := privacyConvert(patchRequest.Privacy)
// 	if message, isValid := isValidPatch(patchRequest, privacy, post); !isValid {
// 		auth.JsonResponse(w, path, message, http.StatusBadRequest)
// 		return
// 	}

// 	if err = queries.UpdatePost(patchRequest, privacy); err != nil {
// 		responses.DBError(w, err, path)
// 		return
// 	}
// 	responses.SuccussOK(w, path)
// }

// func privacyConvert(privacy string) int {
// 	if privacy == "private" {
// 		return 1
// 	}
// 	if privacy == "selected_users" {
// 		return 2
// 	}
// 	return 0
// }

// func isValidPatch(request global.UpdatePostRequest, privacy int, post global.Post) (string, bool) {
// 	message := "There's no changes"
// 	if request.Header != "" && !auth.IsValidHeader(request.Header) {
// 		return "error Content", false
// 	}
// 	if request.Body != "" && !auth.IsValidBody(request.Body) {
// 		return "error body", false
// 	}
// 	if request.Privacy != "" && !auth.IsValidPrivacy(request.Privacy) {
// 		return "error privacy", false
// 	}

// 	if request.Header == "" && request.Body == "" && request.Privacy == "" {
// 		return message, false
// 	}
// 	changed := false

// 	if request.Header != "" && request.Header != post.Header {
// 		changed = true
// 	}
// 	if request.Body != "" && request.Body != post.Body {
// 		changed = true
// 	}
// 	if request.Privacy != "" && (privacy != post.Privacy || privacy == 2) {
// 		changed = true
// 	}

// 	if !changed {
// 		return message, false
// 	}

// 	return "", true
// }
