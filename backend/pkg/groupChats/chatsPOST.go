package groupchats

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strconv"
)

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

	// ! check if the user part of the group

	newMessage.UserID = session.UserID
	newMessage.GroupID = groupID
	newMessage.Body = body

	if !isValidBody(newMessage.Body) {
		responses.InvalidRequest(w, path)
		return
	}
	if !isValidGroupMember(newMessage.UserID, newMessage.GroupID) {
		responses.Forbidden(w, path)
		return
	}

	if err = queries.SetChatMessage(newMessage.GroupID, newMessage.UserID, newMessage.Body, newMessage.Image.Name); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussCreated(w, path)
}
