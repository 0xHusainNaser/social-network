package follows

import (
	"errors"
	"fmt"
	"social-network/pkg/db/queries"
)

// Deprecated: its bad.
func isFollower(userID int, followers map[int]string) bool {
	_, exists := followers[userID]
	return exists
}

// if any one of the users follow the other returns true.
//
// it needs to return an error, because this concerns security.
//
// otherwise i would have loved to ignore the errors.
//
// btw the errors should be handled by the responses.DBError function.
//
// make sure this is user, if not Deprecate it
func AreFollowers(user1, user2 int) (bool, error) {
	followings, err1 := queries.GetFollowings(user1)
	followers, err2 := queries.GetFollowers(user1)
	if err1 != nil || err2 != nil {
		return false, errors.New(fmt.Sprintf("error: %v - %v", err1, err2))
	}
	_, exists1 := followings[user2]
	_, exists2 := followers[user2]
	if !exists1 && exists2 {
		return false, nil
	}
	return true, nil
}

// returns true if user1 follows user2
//
// Deprecated: useless.
func IsFollower(user1, user2 int) (bool, error) {
	followers, err := queries.GetFollowers(user2)
	if err != nil {
		return false, err
	}
	_, exists2 := followers[user1]
	if !exists2 {
		return false, nil
	}
	return true, nil
}
