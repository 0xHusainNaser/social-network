package controlComments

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
		comment:{global.UpdateCommentRequest}
	}
*/
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var req struct {
		ReportID int                         `json:"reportId"`
		Comment  global.UpdateCommentRequest `json:"comment"`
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

	patchRequest := global.UpdateCommentRequest{
		CommentId: req.Comment.CommentId,
		Body:      req.Comment.Body,
	}
	session, _ := middleware.AuthMW(r)
	patch(w, session.UserID, patchRequest)
}

func patch(w http.ResponseWriter, editorId int, patchRequest global.UpdateCommentRequest) {
	comment, err := queries.GetComment(patchRequest.CommentId)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	post, err := queries.GetPost(comment.PostID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if !middleware.IsAdmin(editorId) && post.GroupID != 0 {
		responses.Forbidden(w, path)
		return
	}
	if len(patchRequest.Body) > 50 {
		responses.InvalidRequest(w, path)
		return
	}
	if err = queries.UpdateComment(patchRequest.CommentId, patchRequest.Body); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
