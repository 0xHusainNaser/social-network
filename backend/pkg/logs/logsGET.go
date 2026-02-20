package logs

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get all logs
//
// must be an admin or above
//
//	{
//		// nil
//	}
//
// to get a specific log
//
// must be an admin or above
//
//	{
//		"logId":1
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID int `json:"logId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)

	if !middleware.IsAdmin(session.UserID) {
		responses.Forbidden(w, path)
		return
	}

	if request.ID == 0 {
		logs, err := queries.GetLogs()
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, logs, path)
	} else { // request.ID != 0
		logs, err := queries.GetLog(request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, logs, path)
	}
}
