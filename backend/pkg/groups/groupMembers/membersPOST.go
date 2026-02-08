package groupmembers

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
)

// var roles = []string{"owner","admin","member"}

var DefaultRole = "member"

// request to join a group or invite a user to the group
//
//	{
//		"groupId":1, // not nil
//		"userId":1 => (self id to request | another id to invite) // it will be self request if nil
//	}
//
// if it was an invite, the invited user will be notified, to accept the the invitation.
//
// if it was a request, the owner of the group will be notified, to accept the request.
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request global.Member
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.GroupID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	membersFetch, err := queries.GetGroupMembers(request.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if IsMember(request.UserID, membersFetch) {
		responses.InvalidRequest(w, path)
		return
	}

	if session.UserID == request.UserID || request.UserID == 0 {
		request.UserID = session.UserID
		handleRequest(w, r, request)
	} else {
		handleInvitation(w, r, request, session.UserID)
	}
}

func handleRequest(w http.ResponseWriter, r *http.Request, request global.Member) {
	groupFetch, err := queries.GetGroup(request.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	res, err := queries.SetGroupNotification(request.UserID, groupFetch.OwnerID, groupFetch.GroupID, global.GroupRequest)
	channel, exists := wssec.Connections[groupFetch.OwnerID]
	if exists {
		id, err := res.LastInsertId()
		if err == nil {
			channel.Chan <- wssec.Notification{Category: "notify-group", Action: "new", ObjectID: int(id)}
		}
	}
	// err = queries.SetNotification(request.UserID, groupFetch.OwnerID, groupFetch.GroupID, global.GroupRequest, "")

	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussOK(w, path)
}

func handleInvitation(w http.ResponseWriter, r *http.Request, request global.Member, userID int) {
	res, err := queries.SetGroupNotification(userID, request.UserID, request.GroupID, global.GroupInvite)
	channel, exists := wssec.Connections[request.UserID]
	if exists {
		id, err := res.LastInsertId()
		if err == nil {
			channel.Chan <- wssec.Notification{Category: "notify-group", Action: "new", ObjectID: int(id)}
		}
	}
	// err := queries.SetNotification(userID, request.UserID, request.GroupID, global.GroupInvite, "")

	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussOK(w, path)
}
