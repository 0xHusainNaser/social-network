package groupchats

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
	"strconv"
)

// send a message
// { // ! must be a form NOT JSON
//
//		"groupId":1, // not nil
//		"body":"string", // not nil
//		"image":{image}
//	}
func handlePost(w http.ResponseWriter, r *http.Request) {
	newMessage := global.ChatMessage{}
	gID := r.FormValue("groupId")
	groupID, err := strconv.Atoi(gID)
	if err != nil {
		responses.InvalidRequest(w, path)
		return
	}
	body := r.FormValue("body")

	file, fh, err := r.FormFile("image")
	log.Println(err == http.ErrMissingFile)
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		newMessage.Image = image
		defer file.Close()
	} else if err != http.ErrMissingFile {
		responses.InvalidRequest(w, path)
		defer file.Close()
		return
	}

	session, _ := middleware.AuthMW(r)

	membersFetch, err := queries.GetGroupMembers(groupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if !groupmembers.IsMember(session.UserID, membersFetch) {
		responses.Forbidden(w, path)
		return
	}

	newMessage.UserID = session.UserID
	newMessage.GroupID = groupID
	newMessage.Body = body

	if !IsValidBody(newMessage.Body) {
		responses.InvalidRequest(w, path)
		return
	}
	res, err := queries.SetChatMessage(newMessage.GroupID, newMessage.UserID, newMessage.Body, newMessage.Image.Name)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	lastRow, err := res.LastInsertId()
	if err == nil {
		for _, member := range membersFetch {
			if session.UserID != member.UserID {
				channel, exist := wssec.Connections[member.UserID]
				if exist {
					channel <- wssec.Notification{Category: "group", Action: "new", ObjectID: int(lastRow)}
				}
			}
		}
	}
	responses.SuccussCreated(w, path)
}
