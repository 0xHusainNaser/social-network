package groupchats

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/responses"
	"strconv"
)

func handleGet(w http.ResponseWriter, r *http.Request) {
	message := r.URL.Query().Get("message")
	group := r.URL.Query().Get("group")

	if message != "" {
		messageID, err := strconv.Atoi(message)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		getMessage(w, r, messageID)
	} else if group != "" {
		groupID, err := strconv.Atoi(group)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		getGroup(w, r, groupID)
	} else {
		getAllMessages(w, r)
	}
}

func getMessage(w http.ResponseWriter, r *http.Request, messageID int) {
	message, err := queries.GetMessage(messageID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, message, path)
}

func getGroup(w http.ResponseWriter, r *http.Request, groupID int) {
	chat, err := queries.GetGroupChat(groupID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, chat, path)
}

func getAllMessages(w http.ResponseWriter, r *http.Request) {
	messages, err := queries.GetAllMessages()
	if err != nil {
		log.Println(err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, messages, path)
}
