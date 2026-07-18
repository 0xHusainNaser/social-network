package queries

import (
	"database/sql"
	"social-network/pkg/global"
)

func GetEvent(eventID int) (global.Event, error) {
	query := `
		SELECT
			e.*,
			(
				SELECT COUNT(*)
				FROM event_interactions ei
				WHERE ei.event_id = e.event_id
				AND ei.interaction = 'going'
			) AS going_count,
			(
				SELECT COUNT(*)
				FROM event_interactions ei
				WHERE ei.event_id = e.event_id
				AND ei.interaction = 'interested'
			) AS interested_count,
			(
				SELECT COUNT(*)
				FROM event_interactions ei
				WHERE ei.event_id = e.event_id
				AND ei.interaction = 'not_going'
			) AS not_going_count
		FROM events e
		WHERE e.event_id = ?;
	`

	var event global.Event
	err := global.DB.QueryRow(query, eventID).Scan(
		&event.ID,
		&event.UserID,
		&event.GroupID,
		&event.Title,
		&event.Start,
		&event.TimeStamp,
		&event.GoingCount,
		&event.InterestedCount,
		&event.NotGoingCount,
	)
	if err != nil {
		return global.Event{}, err
	}
	return event, nil
}

func GetEventsByUser(userID int) ([]global.Event, error) {
	query := `
	SELECT * 
	FROM events
	WHERE user_id = ? 
	`
	rows, err := global.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	events := make([]global.Event, 0)
	for rows.Next() {
		var event global.Event
		err := rows.Scan(&event.ID, &event.UserID, &event.GroupID, &event.Title, &event.Start, &event.TimeStamp)
		if err != nil {
			return nil, err
		}
		events = append(events, event)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return events, nil
}

func GetEventsByGroup(groupID int) ([]global.Event, error) {
	query := `
	SELECT * 
	FROM events
	WHERE group_id = ? 
	`
	rows, err := global.DB.Query(query, groupID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	events := make([]global.Event, 0)
	for rows.Next() {
		var event global.Event
		err := rows.Scan(&event.ID, &event.UserID, &event.GroupID, &event.Title, &event.Start, &event.TimeStamp)
		if err != nil {
			return nil, err
		}
		events = append(events, event)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return events, nil
}

func SetEvent(userID, groupID int, description, time string) (sql.Result, error) {
	query := `
		INSERT INTO events
		(user_id, group_id, description, event_time)
		VALUES (?, ?, ?, ?)
	`

	res, err := global.DB.Exec(query, userID, groupID, description, time)
	return res, err
}

func SetEventTime(eventID int, time string) error {
	query := `
		UPDATE events
		SET event_time = ?
		WHERE event_id = ?
	`

	_, err := global.DB.Exec(query, time, eventID)
	return err
}

func SetEventDescription(eventID int, description string) error {
	query := `
		UPDATE events
		SET description = ?
		WHERE event_id = ?
	`

	_, err := global.DB.Exec(query, description, eventID)
	return err
}

func DeleteEvent(eventID int) error {
	query := `
		DELETE FROM events
		WHERE event_id = ?
	`

	_, err := global.DB.Exec(query, eventID)
	return err
}
