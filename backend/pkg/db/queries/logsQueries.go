package queries

import (
	"social-network/pkg/global"
)

func SetLog(logged global.Log) error {
	query := `
		INSERT INTO logs 
		(level, user_id, method, url, headers, body, response, note)
		VALUES
		(?, ?, ?, ?, ?, ?, ?, ?)
	`

	_, err := global.DB.Exec(
		query,
		logged.Level,
		logged.UserID,
		logged.Method,
		logged.Url,
		logged.Headers,
		logged.Body,
		logged.Response,
		logged.Note,
	)

	return err
}
