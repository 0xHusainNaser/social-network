package admin_users

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get anyone's profile
//
//	{
//		"userId":0,
//		"reportId":0,
//		"note":""
//	}
//
// must be an admin
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request struct {
		UserID   int    `json:"userId"`
		ReportID int    `json:"reportId"`
		Note     string `json:"note"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) {
		log.Printf("error %s:{ adminU1 }", path)
		responses.Forbidden(w, path)
		return
	}

	if request.ReportID == 0 || request.UserID == 0 {
		log.Printf("error %s:{ adminU2 }", path)
		responses.InvalidRequest(w, path)
		return
	}

	if _, err := queries.GetReport(request.ReportID); err != nil {
		log.Printf("error %s:{ adminU3 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}

	profile, err := queries.GetUserProfile(request.UserID)
	if err != nil {
		log.Printf("error %s:{ adminU4 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, profile, path)
}
