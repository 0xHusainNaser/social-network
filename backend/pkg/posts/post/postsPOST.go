package post

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strings"
)

//! Must be form not json
/*
{
	"header":"header" //! not null
	"body": "body", //! not null
	"image": {image},
	"groupId": 1
	"privacy": ("public", "private", "selected_users")
}
*/
func handlePost(w http.ResponseWriter, r *http.Request) {
	var createPost global.CreatePost
	session, _ := middleware.AuthMW(r)
	createPost.UserID = session.UserID
	header := r.FormValue("header")
	body := r.FormValue("body")
	privacyRequest := strings.ToLower(r.FormValue("privacy"))
	groupIdRequest := r.FormValue("groupId")

	groupId, err := groupConvertor(w, groupIdRequest, createPost.UserID)
	if err != nil {
		return
	}
	createPost.GroupID = groupId

	if position, isValid := auth.IsValidPost(header, body, privacyRequest); !isValid {
		log.Println(path, ": ", position)
		responses.InvalidRequest(w, path)
		return
	}
	createPost.Header = header
	createPost.Body = body

	userPrivacyFetch, err := queries.GetUserPrivacyLevel(createPost.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if privacyRequest == "" {
		createPost.Privacy = userPrivacyFetch
	} else {
		privacy := privacyConvertor(privacyRequest)
		//? we can remove the condition if the user privacy just for default post privacy and he can choose
		if userPrivacyFetch == 1 && privacy == 0 {
			responses.InvalidRequest(w, path)
			return
		}
		createPost.Privacy = privacy
	}

	if createPost.Privacy == 2 {
		selected := r.FormValue("selected_users")
		createPost.SelectedUsersID, err = getAllowedUsers(selected)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		if err = queries.CheckIfUsers(createPost.SelectedUsersID); err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return
		}
	}

	file, fh, err := r.FormFile("image")
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			log.Printf("error %s:{ LOS } - %v", path, err)
			responses.InvalidRequest(w, path)
			return
		}
		createPost.Image = image
		defer file.Close()
	} else if err != http.ErrMissingFile {
		responses.InvalidRequest(w, path)
		defer file.Close()
		return
	}

	if err = queries.InsertPost(createPost); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussCreated(w, path)
}
