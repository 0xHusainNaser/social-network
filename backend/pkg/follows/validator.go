package follows

func isFollower(userID int, followers map[int]string) bool {
	_, exists := followers[userID]
	return exists
}