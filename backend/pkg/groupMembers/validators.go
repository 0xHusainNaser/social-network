package groupmembers

import (
	"slices"
	"social-network/pkg/global"
)

var roles = []string{"owner", "admin", "member"}

func isMember(userID int, members []global.Member) bool {
	for _, member := range members {
		if member.UserID == userID {
			return true
		}
	}
	return false
}

func isAdmin(userID int, members []global.Member) bool {
	role := ""
	for _, member := range members {
		if member.UserID == userID {
			role = member.Role
			break
		}
	}
	return role == "owner" || role == "admin"
}

func isOwner(userID int, members []global.Member) bool {
	role := ""
	for _, member := range members {
		if member.UserID == userID {
			role = member.Role
			break
		}
	}
	return role == "owner"
}

func isValidRole(role string) bool {
	return slices.Contains(roles, role)
}

func isValidPromotionRole(role string) bool {
	return isValidRole(role) && role != "owner"
}