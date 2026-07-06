package reports

import (
	"log"
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

var moderatorTypes = []string{
	"posts",
	"post_comments",
}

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
//
// to get reports by id
//
//	{
//		"objectType":1
//		"objectId":1
//	}
func HandlerReportsGet(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPut {
		responses.InvalidMethod(w, path)
		return
	}

	var request struct {
		ID         int    `json:"reportId"`
		ObjectType string `json:"objectType"`
		ObjectID   int    `json:"objectId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	log.Println("ObjType:",request.ObjectType,",ObjID:",request.ObjectID)
	session, _ := middleware.AuthMW(r)

	if !middleware.IsModerator(session.UserID) {
		responses.Forbidden(w, path)
		return
	}

	if request.ID == 0 && request.ObjectID == 0 && request.ObjectType == "" {
		var err error
		var reports []global.Report
		if middleware.IsAdmin(session.UserID) {
			reports, err = queries.GetReports()
		} else {
			reports, err = queries.GetModeratorReports()
		}
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		responses.SuccussFetch(w, reports, path)
		return
	} else if request.ObjectID != 0 && request.ObjectType != "" && request.ID == 0 {
		var err error
		var reports []global.Report
		if middleware.IsAdmin(session.UserID) {
			reports, err = queries.GetReportsByObject(request.ObjectType, request.ObjectID)
		} else {
			reports, err = queries.GetModeratorReportsByObject(request.ObjectType, request.ObjectID)
		}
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

		if !middleware.IsAdmin(session.UserID) && !slices.Contains(moderatorTypes, report.ObjectType) {
			responses.Forbidden(w, path)
			return
		}

		responses.SuccussFetch(w, report, path)
		return
	}
}
