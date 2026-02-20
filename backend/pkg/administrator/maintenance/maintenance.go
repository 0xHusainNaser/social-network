package maintenance

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

const path = "Maintenance"

func MaintenanceHandler(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodGet:
		handleGet(w, r)
	case http.MethodPost:
		handlePost(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}

// to get the current maintenance mode.
//
// doesn't need to an admin to do that.
func handleGet(w http.ResponseWriter, r *http.Request) {
	var maintenance struct {
		Mode bool `json:"currentMode"`
	}
	maintenance.Mode = global.IsMaintenanceMode
	responses.SuccussFetch(w, maintenance, path)
}

// to set the current maintenance mode
// must be a server owner
//
//	{
//		"mode":true
//	}
//
// info: true for on, and false for off.
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request struct {
		Mode bool `json:"mode"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	session, _ := middleware.AuthMW(r)
	if !middleware.IsOwner(session.UserID) {
		responses.Forbidden(w, path)
		return
	}

	global.IsMaintenanceMode = request.Mode
	responses.SuccussOK(w, path)
}
