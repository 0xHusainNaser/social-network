package queries

import (
	"log"
	"social-network/pkg/global"
)

func GetGroupMembers(groupID int) ([]global.Member, error) {
	query := `
		SELECT m.group_id, m.user_id, u.username, role, joined_at
		FROM group_members AS m
		JOIN users AS u
		ON m.user_id = u.user_id
		WHERE m.group_id = ?
	`

	rows, err := global.DB.Query(query, groupID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	members := make([]global.Member, 0)
	for rows.Next() {
		var member global.Member
		err := rows.Scan(&member.GroupID, &member.UserID, &member.Username, &member.Role, &member.JoinedAt)
		if err != nil {
			return nil, err
		}
		members = append(members, member)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return members, nil
}

func GetMember(groupID, userID int) (global.Member, error) {
	query := `
		SELECT m.group_id, m.user_id, u.username, role, joined_at
		FROM group_members AS m
		JOIN users AS u
		ON m.user_id = u.user_id
		WHERE m.group_id = ? AND u.user_id = ?
	`
	var member global.Member
	err := global.DB.QueryRow(query, groupID, userID).Scan(&member.GroupID, &member.UserID, &member.Username, &member.Role, &member.JoinedAt)
	if err != nil {
		log.Println(err)
		return global.Member{}, err
	}
	return member, nil
}

func GetMemberships(userID int) ([]global.Member, error) {
	query := `
		SELECT m.group_id, m.user_id, u.username, m.role, m.joined_at
		FROM group_members AS m
		JOIN users AS u
		ON m.user_id = u.user_id
		WHERE m.user_id = ?
	`

	rows, err := global.DB.Query(query, userID)
	if err != nil {
		log.Println(err)
		return nil, err
	}
	defer rows.Close()
	members := make([]global.Member, 0)
	for rows.Next() {
		var member global.Member
		err := rows.Scan(&member.GroupID, &member.UserID, &member.Username, &member.Role, &member.JoinedAt)
		if err != nil {
			log.Println(err)
			return nil, err
		}
		members = append(members, member)
	}
	if err := rows.Err(); err != nil {
		log.Println(err)
		return nil, err
	}
	return members, nil
}

func SetGroupMember(groupID, userID int, role string) error {
	query := `
		INSERT INTO group_members
		(group_id, user_id, role)
		VALUES (?, ?, ?)
	`
	_, err := global.DB.Exec(query, groupID, userID, role)
	return err
}

func SetMemberRole(groupID, userID int, role string) error {
	query := `
		UPDATE group_members
		SET role = ?
		WHERE group_id = ? AND user_id = ?
	`

	_, err := global.DB.Exec(query, role, groupID, userID)
	return err
}

func DeleteMember(groupID, userID int) error {
	query := `
		DELETE FROM group_members
		WHERE group_id = ? AND user_id = ?
	`

	_, err := global.DB.Exec(query, groupID, userID)
	return err
}
