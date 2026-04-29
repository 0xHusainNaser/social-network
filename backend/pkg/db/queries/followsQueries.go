package queries

import (
	"social-network/pkg/global"
)

// returns a map of [userIDs]usernames
func GetFollowings(userID int) (map[int]string, error) {
	query := `
		SELECT f.followed_id, u.username
		FROM follows AS f
		JOIN users AS u
		ON f.followed_id = u.user_id
		WHERE f.follower_id = ?
	`

	rows, err := global.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	follows := make(map[int]string)
	for rows.Next() {
		var id int
		var username string
		err := rows.Scan(&id, &username)
		if err != nil {
			return nil, err
		}
		follows[id] = username
	}
	if rows.Err() != nil {
		return nil, err
	}
	return follows, nil
}

// returns a map of [userIDs]usernames
func GetFollowers(userID int) (map[int]string, error) {
	query := `
		SELECT f.follower_id, u.username
		FROM follows AS f
		JOIN users AS u
		ON f.follower_id = u.user_id
		WHERE f.followed_id = ?
	`

	rows, err := global.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	followers := make(map[int]string)
	for rows.Next() {
		var id int
		var username string
		err := rows.Scan(&id, &username)
		if err != nil {
			return nil, err
		}
		followers[id] = username
	}
	if rows.Err() != nil {
		return nil, err
	}
	return followers, nil
}

func SetFollowing(followerID, followedID int) error {
	query := `
		INSERT INTO follows
		(follower_id, followed_id)
		VALUES (?, ?) 
	`
	_, err := global.DB.Exec(query, followerID, followedID)
	return err
}

func DeleteFollowing(followerID, followedID int) error {
	query := `
		DELETE FROM follows
		WHERE follower_id = ? AND followed_id = ?
	`
	_, err := global.DB.Exec(query, followerID, followedID)
	return err
}

func DeleteFollowingTx(tx global.Tx, followerID, followedID int) error {
	query := `
		DELETE FROM follows
		WHERE follower_id = ? AND followed_id = ?
	`
	_, err := tx.Exec(query, followerID, followedID)
	return err
}

func DeleteAllUserFollowing(followerID int) error {
	query := `
		DELETE FROM follows
		WHERE follower_id = ?
	`
	_, err := global.DB.Exec(query, followerID)
	return err
}
