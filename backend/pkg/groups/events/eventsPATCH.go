package events

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupchats "social-network/pkg/groups/groupChats"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strings"
)

// to edit an events time or description
//
// must be the one who created the event
//
//	{
//		"eventId":1,
//		"description":"something new" // can be nil
//		"time":"YYYY-MM-DD HH:MM:SS" // can be nil
//	}
//
// must at least either a description or a time
func handelPatch(w http.ResponseWriter, r *http.Request) {
	var request global.Event
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	var err error
	session, _ := middleware.AuthMW(r)
	request.UserID = session.UserID
	request.Description = strings.TrimSpace(request.Description)
	if request.Time != "" {
		request.Time, err = GetUTCTime(request.Time)
		if err != nil {
			log.Println(err)
			responses.InvalidRequest(w, path)
			return
		}
	}
	if request.Description != "" && !groupchats.IsValidBody(request.Description) {
		responses.InvalidRequest(w, path)
		return
	}

	eventFetch, err := queries.GetEvent(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if session.UserID != eventFetch.UserID {
		responses.Forbidden(w, path)
		return
	}

	if request.Description != "" {
		if err := queries.SetEventDescription(request.ID, request.Description); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}
	if request.Time != "" {
		if err := queries.SetEventTime(request.ID, request.Time); err != nil {
			responses.DBError(w, err, path)
			return
		}
	}
	responses.SuccussOK(w, path)
}
