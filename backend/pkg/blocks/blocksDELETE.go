package blocks

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to unblock some one
// must be blocked before hand.
//	{
//		"userId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID int `json:"userId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.ID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	blockings, err := queries.GetBlockings(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if _, exists := blockings[request.ID]; !exists {
		responses.InvalidRequest(w, path)
		return
	}
	if err := queries.DeleteBlocking(session.UserID, request.ID); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
