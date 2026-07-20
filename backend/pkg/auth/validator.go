package auth

import (
	"log"
	"regexp"
	"social-network/pkg/global"
	"strings"
	"time"
	"unicode"
)

func IsValid(username, firstName, lastName, dateOfBirth, gender, email, password, nickname, bio string) (string, bool) {
	if !IsValidUsername(username) {
		return "username", false
	}
	if !IsValidName(firstName) {
		return "firstName", false
	}
	if !IsValidName(lastName) {
		return "lastName", false
	}
	if !IsValidDateOfBirth(dateOfBirth) {
		return "dateOfBirth", false
	}
	if !IsValidGender(gender) {
		return "gender", false
	}
	if !IsValidEmail(email) {
		return "email", false
	}
	if !IsValidPassword(password) {
		return "password", false
	}
	if nickname != "" {
		if len(nickname) < 3 || len(nickname) > 20 || strings.Contains(nickname, " ") {
			return "nickName", false
		}
	}
	if len(bio) > 500 {
		return "bio", false
	}
	return "", true
}

func IsValidUpdate(profile global.Profile) bool {
	if !IsValidUsername(profile.Username) {
		return false
	}
	if !IsValidName(profile.FirstName) {
		return false
	}
	if !IsValidName(profile.LastName) {
		return false
	}
	if !IsValidDateOfBirth(profile.DateOfBirth) {
		return false
	}
	if !IsValidGender(profile.Gender) {
		return false
	}
	return true
}

func IsValidUsername(username string) bool {
	if strings.Contains(username, " ") || len(username) < 3 || len(username) > 20 {
		return false
	}
	for _, v := range username {
		if !unicode.IsLetter(v) {
			return false
		}
	}
	return true
}

func IsValidDateOfBirth(dateOfBirth string) bool {
	t, err := time.Parse("2006-01-02", dateOfBirth)
	if err != nil {
		log.Println("date format error:", err)
		return false
	}
	if t.Format("2006-01-02") != dateOfBirth {
		return false
	}

	today := time.Now()
	minDate := time.Date(today.Year()-18, today.Month(), today.Day(), 0, 0, 0, 0, today.Location())
	return t.Before(minDate) || t.Equal(minDate)
}

func IsValidGender(gender string) bool {
	return gender == "male" || gender == "female"
}

func IsValidName(name string) bool {
	name = strings.TrimSpace(name)

	if len(name) < 3 || len(name) > 20 {
		return false
	}
	for _, ch := range name {
		if !unicode.IsLetter(ch) {
			return false
		}
	}

	return true
}

func IsValidPassword(password string) bool {
	var minLen, hasUpper, hasLower, hasNum, hasSpecial bool
	if len(password) >= 8 {
		minLen = true
	}

	for _, ch := range password {
		switch {
		case unicode.IsUpper(ch):
			hasUpper = true
		case unicode.IsLower(ch):
			hasLower = true
		case unicode.IsDigit(ch):
			hasNum = true
		case unicode.IsPunct(ch) || unicode.IsSymbol(ch):
			hasSpecial = true
		}
	}
	return minLen && hasUpper && hasLower && hasNum && hasSpecial
}

func IsValidEmail(email string) bool {
	regex := `^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$`
	re := regexp.MustCompile(regex)
	return re.MatchString(email)
}

func IsValidPost(header, body, privacy string) (string, bool) {
	if !IsValidHeader(header) {
		return "error header", false
	}
	if !IsValidBody(body) {
		return "error Content", false
	}
	if !IsValidPrivacy(privacy) {
		return "error Privacy", false
	}

	return "", true
}

func IsValidHeader(header string) bool {
	if header == "" || len(header) > 50 {
		return false
	}
	return true
}

func IsValidBody(body string) bool {
	if body == "" || len(body) > 250 {
		return false
	}
	return true
}

func IsValidPrivacy(privacy string) bool {
	return privacy == "" || privacy == "public" || privacy == "private" || privacy == "selected_users"
}
