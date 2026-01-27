package groupmembers

import (
	"slices"
	"social-network/pkg/global"
)

var roles = []string{"owner", "admin", "member"}

func IsMember(userID int, members []global.Member) bool {
	for _, member := range members {
		if member.UserID == userID {
			return true
		}
	}
	return false
}

func IsAdmin(userID int, members []global.Member) bool {
	role := ""
	for _, member := range members {
		if member.UserID == userID {
			role = member.Role
			break
		}
	}
	return role == "owner" || role == "admin"
}

func IsOwner(userID int, members []global.Member) bool {
	role := ""
	for _, member := range members {
		if member.UserID == userID {
			role = member.Role
			break
		}
	}
	return role == "owner"
}

func IsValidRole(role string) bool {
	return slices.Contains(roles, role)
}

func IsValidPromotionRole(role string) bool {
	return IsValidRole(role) && role != "owner"
}