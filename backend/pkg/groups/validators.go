package groups

import (
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"unicode"
)

func isValidNewGroup(group global.Group) bool {
	return isValidUser(group.OwnerID) && isValidTitle(group.Title) && isValidDescription(group.Description)
}

func isValidTitle(title string) bool {
	if len(title) < 3 || len(title) > 20 {
		return false
	}
	for _, r := range title {
		if !unicode.IsPrint(r) {
			return false
		}
	}
	return true
}

func isValidDescription(desc string) bool {
	if len(desc) < 0 || len(desc) > 300 {
		return false
	}
	for _, r := range desc {
		if !unicode.IsPrint(r) {
			return false
		}
	}
	return true
}

func isValidUser(userID int) bool {
	_, err := queries.GetUsernameByID(userID)
	if err != nil {
		return false
	}
	return true
}
