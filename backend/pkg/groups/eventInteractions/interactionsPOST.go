package eventinteractions

import (
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

var actions = []string{"going", "interested", "not_going"}

// make an event inter action
// must be in the group the event is in
//
//	{
//		"eventId":1,
//		"action":"going | interested | not_going" // not nil, and must be one of these
//	}
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request global.EventInteraction
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.EventID == 0 || !slices.Contains(actions, request.Action) {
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

	if !groupmembers.IsMember(session.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	interactionPrevFetch, err := queries.GetInteractionByUserAndEvent(session.UserID, request.EventID)
	if err == nil {
		err := queries.DeleteEventInteraction(interactionPrevFetch.ID)
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
	}
	if interactionPrevFetch.Action != request.Action {
		if err := queries.SetEventInteraction(session.UserID, request.EventID, request.Action); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}

	responses.SuccussCreated(w, path)
}
