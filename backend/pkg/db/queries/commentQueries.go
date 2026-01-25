package queries

import (
	"database/sql"
	"social-network/pkg/global"
)

func InsertNewComment(userId, postId int, body, image string) error {
	imageValue := sql.NullString{Valid: false}
	if image != "" {
		imageValue = sql.NullString{String: image, Valid: true}
	}

	_, err := global.DB.Exec("INSERT INTO post_comments (post_id, user_id, body, image) VALUES (?, ?, ?, ?)", postId, userId, body, imageValue)
	return err
}

func DeleteComment(commentId int) error {
	_, err := global.DB.Exec("DELETE FROM post_comments WHERE comment_id = ?", commentId)
	return err
}
