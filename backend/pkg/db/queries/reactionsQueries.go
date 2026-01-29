package queries

import (
	"database/sql"
	"errors"
	"fmt"
	"log"
	"social-network/pkg/global"
)

const (
	Like    = 1
	Dislike = 2
)

func AddLike(where string, positionId, userId int) error {
	// var IsLiked int
	var table string
	var column string
	switch where {
	case global.PostReaction:
		table = "post_reactions"
		column = "post_id"
	case global.CommentReaction:
		table = "comment_reactions"
		column = "comment_id"
	default:
		return errors.New("Invalid Position")
	}
	query := "SELECT reaction FROM " + table + " WHERE user_id = ? AND " + column + " = ?"
	var reaction int
	err := global.DB.QueryRow(query, userId, positionId).Scan(&reaction)
	if err == nil {
		if reaction == Like {
			err = deleteLike(table, column, positionId, userId)
			log.Println("error delete Like: ", err)
			return err
		}
		query = "UPDATE " + table + " SET reaction = ? WHERE user_id = ? AND " + column + " = ?"
		_, err = global.DB.Exec(query, Like, userId, positionId)
		return err
	}
	if errors.Is(err, sql.ErrNoRows) {
		query = "INSERT INTO " + table + " (" + column + ", user_id, reaction) VALUES (?, ?, ?)"
		_, err = global.DB.Exec(
			query,
			positionId, userId, Like,
		)
		return err
	}
	log.Println("error Found Like: ", err)
	return err
}

func deleteLike(table, column string, id, userId int) error {
	_, err := global.DB.Exec(
		fmt.Sprintf("DELETE FROM %s WHERE %s = ? AND user_id = ? AND reaction = ?", table, column),
		id, userId, Like,
	)
	return err
}
