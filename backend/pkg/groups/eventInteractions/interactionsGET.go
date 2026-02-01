package eventinteractions

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get all interactions on an event
// must be in the group of that event or the creator of that event
//
//	{
//		"eventId":1
//	}
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.EventInteraction
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.EventID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	eventFetch, err := queries.GetEvent(request.EventID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	membersFetch, err := queries.GetGroupMembers(eventFetch.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if session.UserID != eventFetch.UserID && !groupmembers.IsMember(session.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	interactions, err := queries.GetEventInteractionsByEvent(request.EventID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, interactions, path)
}
