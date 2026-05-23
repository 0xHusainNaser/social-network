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
	if IsExpired(session) {
		err := queries.DeleteSessionByToken(session.Token)
		if err != nil {
			log.Printf("error %s:{ DeletionToK } - %v", path, err)
		}
		return global.SessionToken{}, errors.New("Token Expired")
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

func ParseDateTime(date string) (time.Time, error) {
	return time.Parse("2006-01-02 15:04:05", date)
}

func ParseDateTimeUTC(date string) (time.Time, error) {
	zone, err := time.LoadLocation("UTC")
	if err != nil {
		return time.Time{}, err
	}
	return time.ParseInLocation("2006-01-02 15:04:05", date, zone)
}

func FormatDateTime(date time.Time) string {
	return date.Format("2006-01-02 15:04:05")
}

func IsExpired(session global.SessionToken) bool {
	expiresTime, err := ParseDateTimeUTC(session.Expires)
	if err != nil {
		log.Printf("error %s:{ UNAbleTime } - %v", path, err)
		return true
	}
	return time.Now().UTC().After(expiresTime)
}
