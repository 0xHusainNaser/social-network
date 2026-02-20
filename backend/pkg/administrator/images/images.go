package admin_images

import (
	"net/http"
	"os"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

const path = "AdminImages"

// to get any image on the server
//
//	{
//		"imageId":"uuid.png",
//		"reportId":0,
//		"note":"i need this because the report says that it contains ****** stuff."
//	}
//
// info: this is not for normal use.
func HandlerAdminImages(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		responses.InvalidMethod(w, path)
		return
	}

	var request struct {
		ImageID  string `json:"imageId"`
		ReportID int    `json:"reportId"`
		Note     string `json:"note"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) {
		responses.Forbidden(w, path)
		return
	}

	if _, err := queries.GetReport(request.ReportID); err != nil {
		responses.InvalidRequest(w, path)
		return
	}

	entries, err := os.ReadDir("uploads")
	if err != nil {
		responses.InternalError(w,err,path)
		return
	}
	
	isValid := false
	for _, entry := range entries {
		if entry.Name() == request.ImageID {
			isValid = true
			break
		}
	} 
	if !isValid {
		responses.InvalidRequest(w,path)
		return
	}

	http.ServeFile(w, r, "uploads/"+request.ImageID)
}

