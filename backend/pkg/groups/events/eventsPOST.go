package events

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupchats "social-network/pkg/groups/groupChats"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
	"strings"
)

// create an event
//
// the user must be in the group that he wants to create an event in
//
//	{
//		"groupId":1,
//		"description":"string", // not nil
//		"time":"YYYY-MM-DD HH:MM:SS"
//	}
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request global.Event
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	var err error
	session, _ := middleware.AuthMW(r)
	request.UserID = session.UserID
	request.Description = strings.TrimSpace(request.Description)
	request.Time, err = GetUTCTime(request.Time)

	if err != nil || !groupchats.IsValidBody(request.Description) || request.GroupID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	membersFetch, err := queries.GetGroupMembers(request.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !groupmembers.IsMember(session.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	res, err := queries.SetEvent(session.UserID, request.GroupID, request.Description, request.Time)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	id, err := res.LastInsertId()
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	request.ID = int(id)
	for _, member := range membersFetch {
		if member.UserID == session.UserID {
			continue
		}
		res, errTemp := queries.SetEventNotification(session.UserID, member.UserID, request.ID)
		if errTemp != nil {
			err = errTemp
		}
		channel, exists := wssec.Connections[member.UserID]
		if exists {
			id, err := res.LastInsertId()
			if err == nil {
				channel.Chan <- wssec.Notification{Category: "notify-event", Action: "new", ObjectID: int(id)}
			}
		}

	}

	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussCreated(w, path)
}
