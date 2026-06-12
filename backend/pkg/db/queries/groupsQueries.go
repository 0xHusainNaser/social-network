package queries

import (
	"log"
	"social-network/pkg/global"
)

func SetNewGroup(ownerID int, title, description string) error {
	query := `
	INSERT INTO groups (owner_id, title, description)
	VALUES (?, ?, ?)
	`
	res, err := global.DB.Exec(query, ownerID, title, description)
	if err != nil {
		return err
	}

	id, err := res.LastInsertId()
	if err != nil {
		log.Println("1", err)
		return err
	}

	err = SetGroupMember(int(id), ownerID, "owner")
	log.Println("2", err)
	return err
}

func GetGroup(groupID int) (global.Group, error) {
	query := `
		SELECT group_id, owner_id, title, description, created_at
		FROM groups
		WHERE group_id = ?
	`
	group := global.Group{}
	err := global.DB.QueryRow(query, groupID).Scan(&group.GroupID, &group.OwnerID, &group.Title, &group.Description, &group.TimeStamp)
	if err != nil {
		return global.Group{}, err
	}
	return group, nil
}

func GetGroupByUser(ownerID int) ([]global.Group, error) {
	query := `
	SELECT group_id, owner_id, title, description, created_at 
	FROM groups
	WHERE owner_id = ? 
	ORDER BY title
	`
	rows, err := global.DB.Query(query, ownerID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	groups := make([]global.Group, 0)
	for rows.Next() {
		var group global.Group
		err := rows.Scan(&group.GroupID, &group.OwnerID, &group.Title, &group.Description, &group.TimeStamp)
		if err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return groups, nil
}

func GetAllGroups() ([]global.Group, error) {
	query := `
		SELECT group_id, owner_id, title, description, created_at
		FROM groups
		ORDER BY title
	`
	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	groups := make([]global.Group, 0)
	for rows.Next() {
		var group global.Group
		err := rows.Scan(&group.GroupID, &group.OwnerID, &group.Title, &group.Description, &group.TimeStamp)
		if err != nil {
			return nil, err
		}
		groups = append(groups, group)
	}
	if err = rows.Err(); err != nil {
		return nil, err
	}
	return groups, nil
}

func SetGroupTitle(groupID int, title string) error {
	query := `
		UPDATE groups
		SET title = ?
		WHERE group_id = ?
	`
	_, err := global.DB.Exec(query, title, groupID)
	return err
}

func SetGroupDescription(groupID int, description string) error {
	query := `
		UPDATE groups
		SET description = ?
		WHERE group_id = ?
	`
	_, err := global.DB.Exec(query, description, groupID)
	return err
}

func SetGroupOwner(groupID int, ownerID int) error {
	query := `
		UPDATE groups
		SET owner_id = ?
		WHERE group_id = ?
	`
	_, err := global.DB.Exec(query, ownerID, groupID)
	return err
}

func SetGroupInformation(groupID, ownerID int, title, description string) error {
	query := `
		UPDATE groups
		SET (owner_id, title, description) = (?, ?, ?)
		WHERE group_id = ?
	`
	_, err := global.DB.Exec(query, ownerID, title, description, groupID)
	return err
}

func DeleteGroup(groupID int) error {
	query := `
		DELETE FROM groups
		WHERE group_id = ?
	`
	_, err := global.DB.Exec(query, groupID)
	return err
}

func DeleteGroupByUser(ownerID int) error {
	query := `
		DELETE FROM groups
		WHERE owner_id = ?
	`
	_, err := global.DB.Exec(query, ownerID)
	return err
}
