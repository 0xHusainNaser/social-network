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
// must be in the group.
// { // ! must be a form NOT JSON
//
//		"groupId":1, // not nil
//		"body":"string", // not nil
//		"image":{image}
//	}
func handlePost(w http.ResponseWriter, r *http.Request) {
	newMessage := global.ChatMessage{}
	groupID, err := strconv.Atoi(r.FormValue("groupId"))
	if err != nil {
		log.Printf("error %s:{ XMA } - %v", path, err)
		responses.InvalidRequest(w, path)
		return
	}

	body := r.FormValue("body")

	if !IsValidBody(body) {
		log.Printf("error %s:{ XMA1 } - %v", path, body)
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)

	membersFetch, err := queries.GetGroupMembers(groupID)
	if err != nil {
		log.Printf("error %s:{ chats1 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}

	if !groupmembers.IsMember(session.UserID, membersFetch) {
		log.Printf("error %s:{ chats2 }", path)
		responses.Forbidden(w, path)
		return
	}

	newMessage.UserID = session.UserID
	newMessage.GroupID = groupID
	newMessage.Body = body

	file, fh, err := r.FormFile("image")
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			log.Printf("error %s:{ MXA3 } - %v", path, err)
			responses.InvalidRequest(w, path)
			return
		}
		newMessage.Image = image
		defer file.Close() // why defer closing the file, this is the last time u use, just close it. // dev
	} else if err != http.ErrMissingFile {
		log.Printf("error %s:{ MXA4 } - %v", path, err)
		responses.InvalidRequest(w, path)
		return
	}

	res, err := queries.SetChatMessage(newMessage.GroupID, newMessage.UserID, newMessage.Body, newMessage.Image.Name)
	if err != nil {
		log.Printf("error %s:{ chats3 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}
	lastRow, err := res.LastInsertId()
	if err == nil {
		for _, member := range membersFetch {
			if session.UserID != member.UserID {
				continue
			}
			
			channel, exist := wssec.Connections[member.UserID]
			if exist {
				channel.Chan <- wssec.Notification{Category: "group", Action: "new", ObjectID: strconv.Itoa(int(lastRow))}
			}
		}
	}
	responses.SuccussCreated(w, path)
}
