package events

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// delete an event
//
// must be the user him self of an admin in the group
//
//	{
//		"eventId":1
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.Event
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)

	eventFetch, err := queries.GetEvent(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	membersFetch, err := queries.GetGroupMembers(eventFetch.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if session.UserID != eventFetch.UserID && !groupmembers.IsAdmin(session.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	if err := queries.DeleteEvent(request.ID); err != nil {
		responses.DBError(w,err, path)
		return
	}
	responses.SuccussOK(w, path)
}
