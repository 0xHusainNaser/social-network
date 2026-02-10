package users

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
!that's used only to remove avatar for the user himself

	{
		"userId":1,
	}
*/
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request global.User
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if request.ID != session.UserID {
		responses.InvalidRequest(w, path)
		return
	}
	if !queries.AvatarExist(session.UserID) {
		responses.InvalidRequest(w,path)
		return
	}
	if err := queries.DeleteAvatar(request.ID); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)
}
