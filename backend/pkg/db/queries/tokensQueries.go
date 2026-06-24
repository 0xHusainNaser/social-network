package queries

import (
	"log"
	"social-network/pkg/global"
)

func SetSession(userID int, token, expiresAt, browser string) error {
	log.Println("okay: ",expiresAt)
	var exist int
	query := `
		SELECT id
		FROM tokens
		WHERE user_id = ?
	`
	err := global.DB.QueryRow(query, userID).Scan(&exist)
	if exist != 0 {
		query = `
			UPDATE tokens
			SET token = ? , browser = ?, expires_at = ?
			WHERE id = ?
		`
		if _, err = global.DB.Exec(query, token, browser, expiresAt, exist); err != nil {
			return err
		}
		return nil
	}
	query = `
	INSERT INTO tokens (user_id, token, browser, expires_at)
	VALUES(?, ?, ?, ?)
	`
	_, err = global.DB.Exec(query, userID, token, browser, expiresAt)
	if err != nil {
		log.Println("SetSession()", "- userID:", userID, "- ERROR:", err)
		return err
	}
	return nil
}

func GetSessionByUser(userID int) (global.SessionToken, error) {
	var session global.SessionToken
	query :=
		`
	SELECT user_id, token, browser, expires_at, created_at FROM tokens WHERE user_id = ?
	`

	err := global.DB.QueryRow(query, userID).Scan(
		&session.UserID,
		&session.Token,
		&session.Browser,
		&session.Expires,
		&session.TimeStamp,
	)

	if err != nil {
		log.Println("GetSessionByUser()", "- userID:", userID, "- ERROR:", err)
		return global.SessionToken{}, err
	}

	// if IsExpired(session.Expires) {
	// 	log.Println("GetSessionByUser()", "- userID:", userID, "- token:", session.Token, "- ERROR:", "expired Session DELETED!")
	// 	err = DeleteSessionByToken(session.Token)
	// 	if err != nil {
	// 		log.Println("GetSessionByUser()", "- userID:", userID, "- token:", session.Token, "- ERROR:", err)
	// 		return global.SessionToken{}, err
	// 	}
	// 	return global.SessionToken{}, errors.New("Expired Session Deleted!")
	// }

	return session, nil
}

func GetSessionByToken(token string) (global.SessionToken, error) {
	var session global.SessionToken
	query :=
		`
	SELECT user_id, token, browser, expires_at, created_at FROM tokens WHERE token = ?
	`

	err := global.DB.QueryRow(query, token).Scan(
		&session.UserID,
		&session.Token,
		&session.Browser,
		&session.Expires,
		&session.TimeStamp,
	)

	if err != nil {
		// log.Println("GetSessionByToken()", "- userID:", token, "- ERROR:", err)
		return global.SessionToken{}, err
	}

	// if IsExpired(session.Expires) {
	// 	log.Println("GetSessionByToken()", "- userID:", session.UserID, "- token:", session.Token, "- ERROR:", "expired Session DELETED!")
	// 	err = DeleteSessionByToken(session.Token)
	// 	if err != nil {
	// 		log.Println("GetSessionByToken()", "- userID:", session.UserID, "- token:", session.Token, "- ERROR:", err)
	// 		return global.SessionToken{}, err
	// 	}
	// 	return global.SessionToken{}, errors.New("Expired Session Deleted!")
	// }

	return session, nil
}

func DeleteSessionByToken(token string) error {
	query := "DELETE FROM tokens WHERE token = ?"

	_, err := global.DB.Exec(query, token)

	if err != nil {
		log.Println("DeleteSessionByToken()", "- token:", token, "- ERROR:", err)
		return err
	}
	return nil
}

func DeleteSessionByUser(user_id int) error {
	query := "DELETE FROM tokens WHERE user_id = ?"

	_, err := global.DB.Exec(query, user_id)

	if err != nil {
		log.Println("DeleteSessionByUser()", "- userID:", user_id, "- ERROR:", err)
		return err
	}
	return nil
}

// Deprecated: token extension is not going to be implemented
func UpdateTokenExpiry(token, date string) error {
	query := `
			UPDATE tokens
			SET expires_at = ?
			WHERE token = ?
		`
	if _, err := global.DB.Exec(query, date, token); err != nil {
		return err
	}
	return nil
}
