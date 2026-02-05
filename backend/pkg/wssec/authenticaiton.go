package wssec

import (
	"social-network/pkg/db/queries"
)

// Deprecated: due to being f***ing useless.
func Authenticated(userID int, token string) bool {
	session, err := queries.GetSessionByToken(token)
	if err != nil {
		return false
	}
	if session.UserID != userID {
		return false
	}
	return true
}
