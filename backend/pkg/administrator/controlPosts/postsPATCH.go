package controlPosts

import (
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
	{
		"reportId":0,
		post:{global.UpdatePostRequest}
	}
*/
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var req struct {
		ReportID int                      `json:"reportId"`
		Post     global.UpdatePostRequest `json:"post"`
	}
	if err := auth.JsonRequest(w, r, path, &req); err != nil {
		return
	}

	if req.ReportID == 0 {
		responses.Forbidden(w, path)
		return
	}
	if _, err := queries.GetReport(req.ReportID); err != nil {
		responses.DBError(w, err, path)
		return
	}

	patchRequest := global.UpdatePostRequest{
		PostID:          req.Post.PostID,
		Header:          req.Post.Header,
		Body:            req.Post.Body,
		Privacy:         req.Post.Privacy,
		SelectedUsersID: req.Post.SelectedUsersID,
	}
	session, _ := middleware.AuthMW(r)
	patch(w, session.UserID, patchRequest)
}

func patch(w http.ResponseWriter, editorId int, patchRequest global.UpdatePostRequest) {
	post, err := queries.GetPost(patchRequest.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if !middleware.IsAdmin(editorId) && post.GroupID != 0 {
		responses.Forbidden(w, path)
		return
	}
	if len(patchRequest.SelectedUsersID) != 0 {
		if err = queries.CheckIfUsers(patchRequest.SelectedUsersID); err != nil {
			responses.DBError(w, err, path)
			return
		}
		allowedUsers, err := queries.GetSelectedUsers(patchRequest.PostID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		slices.Sort(patchRequest.SelectedUsersID)
		slices.Sort(allowedUsers)
		if slices.Equal(patchRequest.SelectedUsersID, allowedUsers) {
			responses.InvalidRequest(w, path)
			return
		}
		patchRequest.Privacy = "selected_users"
	}
	privacy := privacyConvert(patchRequest.Privacy)
	if message, isValid := isValidPatch(patchRequest, privacy, post); !isValid {
		auth.JsonResponse(w, path, message, http.StatusBadRequest)
		return
	}

	if err = queries.UpdatePost(patchRequest, privacy); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
