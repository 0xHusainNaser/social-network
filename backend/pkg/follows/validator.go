package follows

func isFollower(userID int, followers map[int]string) bool {
	for id, _ := range followers {
		if userID == id {
			return true
		}
	}
	return false
}