package middleware

import (
	"errors"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
)

func AuthMW(r *http.Request) (global.SessionToken, error) {
	cookie, err := r.Cookie("session")
	if err != nil {
		return global.SessionToken{}, errors.New("Cannot Get User Cookie")
	}

	session, err := queries.GetSessionByToken(cookie.Value)
	if err != nil {
		if err.Error() == "Expired Session Deleted" {
			return global.SessionToken{}, errors.New("Expired Session Token")
		}
		return global.SessionToken{}, errors.New("Cannot Get Token Information")
	}
	return session, nil
}
