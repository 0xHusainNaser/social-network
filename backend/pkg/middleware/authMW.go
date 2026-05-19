package middleware

import (
	"errors"
	"log"
	"net/http"
	"slices"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/responses"
	"time"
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

// returns true if the user role is a moderator or above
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

// returns true if the user role is an admin or above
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

// returns true if the user role is an owner
func IsOwner(userID int) bool {
	role, err := queries.GetUserRole(userID)
	if err != nil {
		return false
	}
	return global.OwnerRole == role
}

func IsUserBanned(w http.ResponseWriter, userId int) bool {
	userEmail, err := queries.GetUserEmail(userId)
	if err != nil {
		responses.DBError(w, err, "")
		return false
	}
	isBanned, err := queries.IsBanned(userEmail)
	if err != nil {
		responses.DBError(w, err, "")
		return false
	}
	if isBanned {
		checkTimeOut, err := queries.GetBanExpiry(userEmail)
		if err != nil {
			responses.DBError(w, err, "")
			return false
		}

		if checkTimeOut == nil {
			responses.InvalidRequest(w, "")
			return false
		}
		if time.Now().UTC().Before(*checkTimeOut) {
			responses.InvalidRequest(w, "")
			return false
		}

		if err := queries.UnBanUser(userEmail); err != nil {
			responses.DBError(w, err, "")
			return false
		}
	}
	return true
}
