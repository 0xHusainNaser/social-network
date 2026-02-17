package groupchats

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get a specific message
//
//	must be in the group
//	{
//		"messageId":1,
//	}
func HandlerGroupChatImages(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID int `json:"messageId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.ID == 0 {
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)

	messageFetch, err := queries.GetMessage(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	membersFetch, err := queries.GetGroupMembers(messageFetch.GroupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !groupmembers.IsMember(session.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	http.ServeFile(w, r, "uploads/"+messageFetch.Image.Name)
}
