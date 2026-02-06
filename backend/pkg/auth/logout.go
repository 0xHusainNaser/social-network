package auth

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
	{
		"userId":1
	}
*/

const path = "Logout"

func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	var request global.User
	if err := JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if session.UserID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	if request.ID != session.UserID {
		responses.Forbidden(w, path)
		return
	}
	if err := queries.DeleteSessionByUser(request.ID); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
	})
	responses.SuccussOK(w, path)

}
