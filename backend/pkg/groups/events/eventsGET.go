package events

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

type eventRequest struct {
	ID      int `json:"eventId"`
	GroupID int `json:"groupId"`
	UserID  int
}


// ! Deprecated: requires further work. // dev
// and kinda useless.

// get all events made by a user_id
//
// must be the user him self
//
//	{
//			empty
//	}
//
// ---

// get events by id
//
// must be in the same group as the event
//
//	{
//		"eventId":1
//	}
//
// ---
//
//
// get all events in a group
//
// must be in the group
//
//	{
//		"groupId":1
//	}
//
// if a request comes with multiple types of values, as in eventId and groupId,
// the most specific one will be used (eventId)
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request eventRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	request.UserID = session.UserID

	if request.GroupID != 0 && request.GroupID != 0 {
		responses.InvalidRequest(w, path)
		return
	}

	if request.ID != 0 {
		getEvent(w, r, request)
	} else if request.GroupID != 0 {
		getEventsByGroup(w, r, request)
	} else {
		// getEventsByUser(w, r, request) // * deprecated
		responses.InvalidRequest(w, path)
	}
}

func getEvent(w http.ResponseWriter, r *http.Request, request eventRequest) {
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

	if !groupmembers.IsMember(request.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	responses.SuccussFetch(w, eventFetch, path)
}

func getEventsByGroup(w http.ResponseWriter, r *http.Request, request eventRequest) {
	membersFetch, err := queries.GetGroupMembers(request.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	if !groupmembers.IsMember(request.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	eventsFetch, err := queries.GetEventsByGroup(request.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, eventsFetch, path)
}

// Deprecated: unless you handle when the user is not in the groups he created events in anymore, DON'T USE IT
func getEventsByUser(w http.ResponseWriter, r *http.Request, request eventRequest) {
	eventsFetch, err := queries.GetEventsByUser(request.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, eventsFetch, path)
}
