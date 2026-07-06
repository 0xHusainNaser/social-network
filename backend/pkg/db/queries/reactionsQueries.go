package queries

import (
	"database/sql"
	"log"
	"social-network/pkg/global"
)

const (
	postReactionTable    = "post_reactions"
	postColomn           = "post_id"
	commentReactionTable = "comment_reactions"
	commentColomn        = "comment_id"
	Like                 = 1
	Dislike              = 2
)

func addReaction(table, column string, itemID, userId, reaction int) error {
	var exist int
	query := "SELECT reaction FROM " + table + " WHERE " + column + " = ? AND user_id = ?"
	err := global.DB.QueryRow(query, itemID, userId).Scan(&exist)
	if err != nil && err != sql.ErrNoRows {
		return err
	}
	if err == sql.ErrNoRows {
		query = "INSERT INTO " + table + " (" + column + ", user_id, reaction) VALUES (?, ?, ?)"
		_, err = global.DB.Exec(query, itemID, userId, reaction)
		return err
	}
	if exist == reaction {
		return deleteReaction(table, column, itemID, userId, exist)
	}
	return updateReaction(table, column, itemID, userId, reaction)
}

func deleteReaction(table, colomn string, colomnId, userId, reaction int) error {
	query := "DELETE FROM " + table + " WHERE " + colomn + " = ? AND user_id = ? AND reaction = ?"
	_, err := global.DB.Exec(query, colomnId, userId, reaction)
	return err
}

func updateReaction(table, colomn string, colomnId, userId, reaction int) error {
	query := "UPDATE " + table + " SET reaction = ? WHERE " + colomn + " = ? AND user_id = ?"
	_, err := global.DB.Exec(query, reaction, colomnId, userId)
	return err
}

func AddPostReaction(postId, userId, reaction int) error {
	return addReaction(postReactionTable, postColomn, postId, userId, reaction)
}

func AddCommentReaction(commentId, userId, reaction int) error {
	return addReaction(commentReactionTable, commentColomn, commentId, userId, reaction)
}

func GetPostReactions(postId int, userId int) (global.PostReactions, error) {
	var reactions global.PostReactions
	reactions.PostID = postId

	query := `
		SELECT
			COALESCE(SUM(CASE WHEN reaction = ? THEN 1 ELSE 0 END), 0) AS likes,
			COALESCE(SUM(CASE WHEN reaction = ? THEN 1 ELSE 0 END), 0) AS dislikes,
			COALESCE((
				SELECT reaction
				FROM post_reactions
				WHERE post_id = ? AND user_id = ?
			), 0) AS reaction
		FROM post_reactions
		WHERE post_id = ?
	`

	err := global.DB.QueryRow(
		query,
		Like,
		Dislike,
		postId,
		userId,
		postId,
	).Scan(
		&reactions.Likes,
		&reactions.DisLikes,
		&reactions.Reaction,
	)

	return reactions, err
}
func GetCommentReactions(commentId int, userId int) (global.CommentsReactions, error) {
	var reactions global.CommentsReactions
	reactions.CommentID = commentId

	query := `
		SELECT
			COALESCE(SUM(CASE WHEN reaction = ? THEN 1 ELSE 0 END), 0) AS likes,
			COALESCE(SUM(CASE WHEN reaction = ? THEN 1 ELSE 0 END), 0) AS dislikes,
			COALESCE((
				SELECT reaction
				FROM comment_reactions
				WHERE comment_id = ? AND user_id = ?
			), 0) AS reaction
		FROM comment_reactions
		WHERE comment_id = ?
	`

	err := global.DB.QueryRow(
		query,
		Like,
		Dislike,
		commentId,
		userId,
		commentId,
	).Scan(
		&reactions.Likes,
		&reactions.DisLikes,
		&reactions.Reaction,
	)
	return reactions, err
}
