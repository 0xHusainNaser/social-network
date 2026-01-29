package post

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strconv"
	"strings"
)

//! Must be form not json

/*
	"header":"header" //! not null
	"body": "body", //! not null
	"image": {image},
	"groupId": 1
	"privacy": ("public", "private", "selected_users")
*/

func handlePost(w http.ResponseWriter, r *http.Request) {
	var post global.CreatePostRequest
	session, err := middleware.AuthMW(r)
	if err != nil {
		auth.JsonResponse(w, path, err.Error(), http.StatusUnauthorized)
		return
	}

	header := r.FormValue("header")
	body := r.FormValue("body")
	privacyRequest := strings.ToLower(r.FormValue("privacy"))
	groupIdRequest := r.FormValue("groupId")

	groupId, err := groupConvertor(w, groupIdRequest, session.UserID)
	if err != nil {
		return
	}

	if position, isValid := auth.IsValidPost(header, body, privacyRequest); !isValid {
		log.Println(path, ": ", position)
		responses.InvalidRequest(w, path)
		return
	}

	privacy := privacyConvertor(privacyRequest)

	file, fh, err := r.FormFile("image")
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		post.Image = image
		defer file.Close()
	} else if err != http.ErrMissingFile {
		responses.InvalidRequest(w, path)
		defer file.Close()
		return
	}

	if err = queries.InsertPost(session.UserID, groupId, privacy, header, body, post.Image.Name); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussCreated(w, path)
}

func privacyConvertor(privacy string) int {
	if privacy == "private" {
		return 1
	} else if privacy == "selected_users" {
		return 2
	}
	return 0
}

func groupConvertor(w http.ResponseWriter, groupIdRequest string, userId int) (int, error) {
	if groupIdRequest == "" {
		return 0, nil
	}
	groupId, err := strconv.Atoi(groupIdRequest)
	if err != nil {
		responses.InvalidRequest(w, path)
		return -1, err
	}
	members, err := queries.GetGroupMembers(groupId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return -1, err
	}
	if !groupmembers.IsMember(userId, members) {
		responses.Forbidden(w, path)
		return -1, errors.New("Not Member")
	}
	return groupId, nil
}
