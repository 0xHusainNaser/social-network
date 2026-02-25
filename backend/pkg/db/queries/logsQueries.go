package queries

import (
	"social-network/pkg/global"
)

func SetLog(logged global.Log) (int, error) {
	query := `
		INSERT INTO logs 
		(level, user_id, method, url, headers, body, response, note)
		VALUES
		(?, ?, ?, ?, ?, ?, ?, ?)
	`

	if logged.UserID == 0 {
		query = `
			INSERT INTO logs 
			(level, user_id, method, url, headers, body, response, note)
			VALUES
			(?, NULL, ?, ?, ?, ?, ?, ?)
		`
		res, err := global.DB.Exec(
			query,
			logged.Level,
			logged.Method,
			logged.Url,
			logged.Headers,
			logged.Body,
			logged.Response,
			logged.Note,
		)
		last, _ := res.LastInsertId()
		return int(last), err
	}

	res, err := global.DB.Exec(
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

	last, _ := res.LastInsertId()
	return int(last), err
}

func GetLogs() ([]global.Log, error) {
	query := `
		SELECT log_id, COALESCE(level, '') AS level, COALESCE(user_id, 0) AS user_id, COALESCE(method, '') AS method, COALESCE(url, '') AS url, COALESCE(headers, '') AS headers, COALESCE(body, '') AS body, COALESCE(response, '') AS response, COALESCE(note, '') AS note, created_at FROM logs 
	`
	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	logs := make([]global.Log, 0)
	for rows.Next() {
		var item global.Log
		err := rows.Scan(
			&item.ID,
			&item.Level,
			&item.UserID,
			&item.Method,
			&item.Url,
			&item.Headers,
			&item.Body,
			&item.Response,
			&item.Note,
			&item.TimeStamp,
		)
		if err != nil {
			return nil, err
		}
		logs = append(logs, item)
	}
	if err = rows.Err(); err != nil {
		return nil, err
	}
	return logs, nil
}

func GetLog(logID int) (global.Log, error) {
	query := `
		SELECT log_id, COALESCE(level, '') AS level, COALESCE(user_id, 0) AS user_id, COALESCE(method, '') AS method, COALESCE(url, '') AS url, COALESCE(headers, '') AS headers, COALESCE(body, '') AS body, COALESCE(response, '') AS response, COALESCE(note, '') AS note, created_at FROM logs
		WHERE log_id = ?
	`
	item := global.Log{}
	err := global.DB.QueryRow(query, logID).Scan(
		&item.ID,
		&item.Level,
		&item.UserID,
		&item.Method,
		&item.Url,
		&item.Headers,
		&item.Body,
		&item.Response,
		&item.Note,
		&item.TimeStamp,
	)
	if err != nil {
		return global.Log{}, err
	}
	return item, nil
}

func SetResponse(logID int, response string) error {
	query := `
		UPDATE logs
		SET response = ?
		WHERE log_id = ?
	`

	_, err := global.DB.Exec(query, response, logID)
	return err
}
