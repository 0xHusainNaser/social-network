package middleware

import (
	"errors"
	"log"
	"net/http"
	"slices"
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
		return global.SessionToken{}, errors.New("Cannot Get Token Information")
	}
	if session.Browser != r.UserAgent() {
		err := queries.DeleteSessionByToken(session.Token)
		if err != nil {
			log.Println(err)
		}
		return global.SessionToken{}, errors.New("Invalid Token Information")
	}
	return session, nil
}

func IsModerator(userID int) bool {
	role, err := queries.GetUserRole(userID)
	if err != nil {
		return false
	}

	if !slices.Contains([]string{global.ModeratorRole, global.AdminRole, global.OwnerRole}, role) {
		return false
	}

	return true
}

func IsAdmin(userID int) bool {
	role, err := queries.GetUserRole(userID)
	if err != nil {
		return false
	}

	if !slices.Contains([]string{global.AdminRole, global.OwnerRole}, role) {
		return false
	}

	return true
}

func IsOwner(userID int) bool {
	role, err := queries.GetUserRole(userID)
	if err != nil {
		return false
	}

	if global.OwnerRole == role {
		return false
	}

	return true
}
