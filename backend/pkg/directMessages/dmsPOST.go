package directmessages

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupchats "social-network/pkg/groups/groupChats"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
	"strconv"
	"strings"
)

// set a message
// must be following the receiver, or the receiver following you.
// { // ! must be a form NOT JSON
//
//		"userId":1, // the one u sending to
//		"body":"content",
//		"image":"imageData",
//	}
func handlePost(w http.ResponseWriter, r *http.Request) {
	newMessage := global.DirectMessage{}
	session, _ := middleware.AuthMW(r)
	var err error
	newMessage.Receiver.ID, err = strconv.Atoi(r.FormValue("userId"))
	if err != nil || newMessage.Receiver.ID == session.UserID {
		responses.InvalidRequest(w, path)
		return
	}
	newMessage.Body = strings.TrimSpace(r.FormValue("body"))

	if !groupchats.IsValidBody(newMessage.Body) {
		responses.InvalidRequest(w, path)
		return
	}

	followings, err := queries.GetFollowings(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	followers, err := queries.GetFollowers(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if _, exist := followers[newMessage.Receiver.ID]; !exist {
		if _, exist := followings[newMessage.Receiver.ID]; !exist {
			log.Printf("error %s:{ for }", path)
			responses.Forbidden(w, path)
			return
		}
	}
	if responses.BlockCheck(w, path, session.UserID, newMessage.Receiver.ID) {
		return
	}

	file, fh, err := r.FormFile("image")
	log.Println(err == http.ErrMissingFile)
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		newMessage.Image = image.Name
		defer file.Close()
	} else if err != http.ErrMissingFile {
		responses.InvalidRequest(w, path)
		return
	}

	res, err := queries.SetDirectMessage(session.UserID, newMessage.Receiver.ID, newMessage.Body, newMessage.Image)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	channel, exists := wssec.Connections[newMessage.Receiver.ID]
	if exists {
		id, err := res.LastInsertId()
		if err == nil {
			select {
			case channel.Chan <- wssec.Notification{Category: "direct", Action: "new", ObjectID: strconv.Itoa(int(id))}:
			default:
			}
		}
	}
	responses.SuccussCreated(w, path)
}
