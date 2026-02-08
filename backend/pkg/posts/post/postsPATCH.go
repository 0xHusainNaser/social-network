package post

import (
	"log"
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

//edit post
//! must at least one not nil
// must be the author
/*
	{
		"postId":1, //! not nil always
		"header":"header",
		"body":"body",
		"privacy","privacy"
		"selected_users":[1,2,3,4] //!int
	}
*/
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var request global.UpdatePostRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.PostID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	post, err := queries.GetPost(request.PostID)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	if post.UserID != session.UserID {
		responses.Forbidden(w, path)
		return
	}
	if len(request.SelectedUsersID) != 0 {
		if err = queries.CheckIfUsers(request.SelectedUsersID); err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return
		}
		allowedUsers, err := queries.GetSelectedUsers(request.PostID)
		if err != nil {
			log.Println("Here: ", err)
			return
		}
		slices.Sort(request.SelectedUsersID)
		slices.Sort(allowedUsers)
		if slices.Equal(request.SelectedUsersID, allowedUsers) {
			responses.InvalidRequest(w, path)
			return
		}
		request.Privacy = "selected_users"
	}
	privacy := privacyConvertor(request.Privacy)
	if message, isValid := isValidPatch(request, privacy, post); !isValid {
		auth.JsonResponse(w, path, message, http.StatusBadRequest)
		return
	}

	if err = queries.UpdatePost(request, privacy); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
