package groupchats

import (
	"unicode"
)

func isValidBody(body string) bool {
	if len(body) < 1 || len(body) > 250 {
		return false
	}
	for _, r := range body {
		if !unicode.IsPrint(r) {
			return false
		}
	}
	return true
}

func isValidGroupMember(userID, groupID int) bool {
	// ! DO IT AFTER DOING THE MEMBERS DB
	return true
}
