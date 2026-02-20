package admin_messages

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get any message in the server
//
// must be an admin
//
//	{
//		"messageId":0,
//		"groups":true, // can be nil to indicate a directMessage
//		"reportId":0
//		"note":"" // cam ne nil, but shouldn't be
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		MessageID      int    `json:"messageId"`
		IsGroupMessage bool   `json:"groups"`
		ReportID       int    `json:"reportId"`
		Note           string `json:"note"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) {
		responses.Forbidden(w, path)
		return
	}

	if request.MessageID == 0 || request.ReportID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	if _, err := queries.GetReport(request.ReportID); err != nil {
		responses.InvalidRequest(w, path)
		return
	}

	if request.IsGroupMessage {
		message, err := queries.GetMessage(request.MessageID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, message, path)
	} else {
		message, err := queries.GetDirectMessage(request.MessageID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, message, path)
	}
}
