package queries

import "social-network/pkg/global"

// returns a map of [userIDs]usernames
//
// get a list of users that the given user has blocked
func GetBlockings(userID int) (map[int]string, error) {
	query := `
		SELECT b.blocked_id, u.username
		FROM blocks AS b
		JOIN users AS u
		ON b.blocked_id = u.user_id
		WHERE b.blocker_id = ?
	`

	rows, err := global.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	blocks := make(map[int]string)
	for rows.Next() {
		var id int
		var username string
		err := rows.Scan(&id, &username)
		if err != nil {
			return nil, err
		}
		blocks[id] = username
	}
	if rows.Err() != nil {
		return nil, err
	}
	return blocks, nil
}

// returns a map of [userIDs]usernames
//
// get a list of users, where all of those users had blocked the given user,
func GetBlockers(userID int) (map[int]string, error) {
	query := `
		SELECT b.blocker_id, u.username
		FROM blocks AS b
		JOIN users AS u
		ON b.blocker_id = u.user_id
		WHERE b.blocked_id = ?
	`

	rows, err := global.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	blockers := make(map[int]string)
	for rows.Next() {
		var id int
		var username string
		err := rows.Scan(&id, &username)
		if err != nil {
			return nil, err
		}
		blockers[id] = username
	}
	if rows.Err() != nil {
		return nil, err
	}
	return blockers, nil
}

// some one blocks some other person
func SetBlocking(tx global.Tx, blockerID, blockedID int) error {
	query :=`
		INSERT INTO blocks
		(blocker_id, blocked_id)
		VALUES (?, ?) 
	`
	_, err := tx.Exec(query, blockerID, blockedID)
	return err
}

// remove a block
func DeleteBlocking(blockerID, blockedID int) error {
	query :=`
		DELETE FROM blocks
		WHERE blocker_id = ? AND blocked_id = ?
	`
	_, err := global.DB.Exec(query, blockerID, blockedID)
	return err
}

// remove all blocks
func DeleteAllUserBlocking(blockerID int) error {
	query :=`
		DELETE FROM blocks
		WHERE blocker_id = ?
	`
	_, err := global.DB.Exec(query, blockerID)
	return err
}
