package queries

import "social-network/pkg/global"

func GetEventInteraction(interactionID int) (global.EventInteraction, error) {
	query := `
		SELECT *
		FROM event_interactions
		WHERE interaction_id = ?
	`

	var item global.EventInteraction
	err := global.DB.QueryRow(query, interactionID).Scan(&item.ID, &item.UserID, &item.EventID, &item.Action, &item.TimeStamp)
	if err != nil {
		return global.EventInteraction{}, err
	}
	return item, nil
}

func GetInteractionByUserAndEvent(userID, EventID int) (global.EventInteraction, error) {
	query := `
		SELECT *
		FROM event_interactions
		WHERE user_id = ? AND event_id = ?
	`
	var item global.EventInteraction
	err := global.DB.QueryRow(query, userID, EventID).Scan(&item.ID, &item.UserID, &item.EventID, &item.Action, &item.TimeStamp)
	if err != nil {
		return global.EventInteraction{}, err
	}
	return item, nil
}

func GetEventInteractionsByEvent(eventID int) ([]global.EventInteraction, error) {
	query := `
		SELECT *
		FROM event_interactions
		WHERE event_id = ?
	`

	rows, err := global.DB.Query(query, eventID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	interactions := make([]global.EventInteraction, 0)
	for rows.Next() {
		var item global.EventInteraction
		err := rows.Scan(&item.ID, &item.UserID, &item.EventID, &item.Action, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		interactions = append(interactions, item)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return interactions, nil
}

func GetEventInteractionsByUser(userID int) ([]global.EventInteraction, error) {
	query := `
		SELECT *
		FROM event_interactions
		WHERE user_id = ?
	`

	rows, err := global.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	interactions := make([]global.EventInteraction, 0)
	for rows.Next() {
		var item global.EventInteraction
		err := rows.Scan(&item.ID, &item.UserID, &item.EventID, &item.Action, &item.TimeStamp)
		if err != nil {
			return nil, err
		}
		interactions = append(interactions, item)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return interactions, nil
}

func SetEventInteraction(userID, eventID int, action string) error {
	query := `
		INSERT INTO event_interactions
		(user_id, event_id, interaction)
		VALUES (?, ?, ?)
	`

	_, err := global.DB.Exec(query, userID, eventID, action)
	return err
}

// this updates the interaction
func SetEventInteractionAction(interactionID int, action string) error {
	query := `
		UPDATE event_interactions
		SET interaction = ?
		WHERE interaction_id = ?
	`

	_, err := global.DB.Exec(query, action, interactionID)
	return err
}

func DeleteEventInteraction(interactionID int) error {
	query := `
		DELETE FROM event_interactions
		WHERE interaction_id = ?
	`

	_, err := global.DB.Exec(query, interactionID)
	return err
}
