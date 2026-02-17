package directmessages

import (
	"net/http"
	"os"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupchats "social-network/pkg/groups/groupChats"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/wssec"
	"strconv"
	"strings"
	"time"
)

// edit a message
// must be the sender and within a certain timeframe. ~ 1m
//
//	{ //! FORM PLEASE
//		"messageId":1
//		"body":"content", // can be nil
//		"image":data // can be nil
//	}
//
// if both nil the image alone will be deleted // ! this functionality should be in the DELETE handler.
func handlePatch(w http.ResponseWriter, r *http.Request) {
	request := global.DirectMessage{}
	var err error
	request.ID, err = strconv.Atoi(r.FormValue("messageId"))
	if err != nil {
		responses.InvalidRequest(w, path)
		return
	}
	if request.ID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	request.Body = strings.TrimSpace(r.FormValue("body"))
	session, _ := middleware.AuthMW(r)

	if !groupchats.IsValidBody(request.Body) && request.Body != "" {
		responses.InvalidRequest(w, path)
		return
	}

	messageFetch, err := queries.GetDirectMessage(request.ID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if messageFetch.Sender.ID != session.UserID {
		responses.Forbidden(w, path)
		return
	}
	if responses.BlockCheck(w, path, session.UserID, messageFetch.Receiver.ID) {
		return
	}

	sentAt, err := time.Parse("2006-01-02 15:04:05", messageFetch.TimeStamp)
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}
	if time.Since(sentAt) > global.TimeToDeleteMessage {
		responses.Forbidden(w, path)
		return
	}

	file, fh, imageErr := r.FormFile("image")

	tx, err := global.DB.Begin()
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}

	if request.Body != "" {
		err = queries.SetDirectMessageBody(tx, request.ID, request.Body)
		if err != nil {
			tx.Rollback()
			responses.DBError(w, err, path)
			return
		}
	}

	if imageErr != http.ErrMissingFile {
		if imageErr != nil {
			tx.Rollback()
			responses.InvalidRequest(w, path)
			return
		}
		defer file.Close()
		oldImage := messageFetch.Image

		image, err := images.HandleImage(file, fh)
		if err != nil {
			tx.Rollback()
			responses.InvalidRequest(w, path)
			return
		}
		request.Image = image.Name
		err = queries.SetDirectMEssageImage(tx, request.ID, request.Image)
		if err != nil {
			tx.Rollback()
			responses.DBError(w, err, path)
			return
		}
		if oldImage != "" {
			err = os.Remove("uploads/" + oldImage)
			if err != nil {
				tx.Rollback()
				responses.InternalError(w, err, path)
				return
			}
		}
	}

	if imageErr == http.ErrMissingFile && request.Body == "" {
		oldImage := messageFetch.Image

		if oldImage == "" {
			tx.Rollback()
			responses.InvalidRequest(w, path)
			return
		}

		err = queries.SetDirectMEssageImage(tx, request.ID, "")
		if err != nil {
			tx.Rollback()
			responses.DBError(w, err, path)
			return
		}
		err = os.Remove("uploads/" + oldImage)
		if err != nil {
			tx.Rollback()
			responses.InternalError(w, err, path)
			return
		}
	}

	err = tx.Commit()
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}
	channel, exists := wssec.Connections[messageFetch.Receiver.ID]
	if exists {
		channel.Chan <- wssec.Notification{Category: "direct", Action: "modify", ObjectID: messageFetch.ID}
	}
	responses.SuccussOK(w, path)
}
