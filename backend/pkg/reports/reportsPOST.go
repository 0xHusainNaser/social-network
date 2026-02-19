package reports

import (
	"database/sql"
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupchats "social-network/pkg/groups/groupChats"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

var objectTypes = []string{
	"users",
	"posts",
	"post_comments",
	"direct_messages",
	"chat_messages",
	"events",
	"groups",
}

// to create a report
//
//	{
//	    "content":"d",
//	    "objectId":2,
//	    "objectType":"post_comments"
//	}
//
// the content must be supplied by user, and the rest are supplied by the frontend.
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request struct {
		Content    string `json:"content"`
		ObjectID   int    `json:"objectId"`
		ObjectType string `json:"objectType"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if !groupchats.IsValidBody(request.Content) {
		responses.InvalidRequest(w, path)
		return
	}

	if !slices.Contains(objectTypes, request.ObjectType) {
		responses.InvalidRequest(w, path)
		return
	}

	err := queries.CheckObject(request.ObjectType, request.ObjectID)
	if err != nil {
		if err == sql.ErrNoRows {
			responses.InvalidRequest(w, path)
			return
		}
		responses.DBError(w, err, path)
		return
	}
	session, _ := middleware.AuthMW(r)

	if queries.SetReport(global.Report{
		Content: request.Content,
		ObjectID: request.ObjectID,
		ObjectType: request.ObjectType,
		ReporterID: session.UserID,
	}) != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussCreated(w, path)

}
