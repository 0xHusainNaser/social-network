package reports

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get all reports
//
//	{
//		// nil
//	}
//
// to get a single report
//
//	{
//		"reportId":1
//	}
func HandlerReportsGet(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		responses.InvalidMethod(w, path)
		return
	}

	var request struct {
		ID int `json:"reportId"`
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
		reports, err := queries.GetReports()
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, reports, path)
		return
	} else {
		report, err := queries.GetReport(request.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, report, path)
		return
	}
}
