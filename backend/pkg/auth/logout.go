package auth

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// ill just make it take nothing, or empty data
// could this be a security risk? i don't know...
func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	if err := queries.DeleteSessionByUser(session.UserID); err != nil {
		responses.DBError(w, err, global.Logout)
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name:     "session",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
	})
	responses.SuccussOK(w, global.Logout)

}
