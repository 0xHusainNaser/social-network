package queries

import (
	"database/sql"
	"fmt"
	"math"
	"slices"
	"social-network/pkg/global"
)

func InsertNewComment(userId, postId int, body, image string) (sql.Result, error) {
	imageValue := sql.NullString{Valid: false}
	if image != "" {
		imageValue = sql.NullString{String: image, Valid: true}
	}

	res, err := global.DB.Exec("INSERT INTO post_comments (post_id, user_id, body, image) VALUES (?, ?, ?, ?)", postId, userId, body, imageValue)
	return res, err
}

func DeleteComment(commentId int) error {
	_, err := global.DB.Exec("DELETE FROM post_comments WHERE comment_id = ?", commentId)
	return err
}

func GetPostComments(postId int) ([]global.Comment, error) {
	query := `
		SELECT comment_id, post_id, user_id, body, COALESCE(image, '') AS image, created_at
		FROM post_comments
		WHERE post_id = ?
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, postId)
	if err != nil {
		return []global.Comment{}, err
	}
	defer rows.Close()
	comments := make([]global.Comment, 0)
	for rows.Next() {
		var comment global.Comment
		err := rows.Scan(&comment.ID, &comment.PostID, &comment.UserID, &comment.Body, &comment.Image, &comment.TimeStamp)
		if err != nil {
			return nil, err
		}

		comments = append(comments, comment)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return comments, err
}

func GetPostCommentsPagination(postId, steps, targetId int) ([]global.Comment, error) {
	order := "ASC"
	operation := ">"
	if steps < 0 {
		order = "DESC"
		if targetId != 0 {
			operation = "<"
		}
	}
	steps = int(math.Abs(float64(steps)))
	query := `
		SELECT comment_id, post_id, user_id, body, COALESCE(image, '') AS image, created_at
		FROM post_comments
		WHERE post_id = ?` + fmt.Sprintf(` AND
		comment_id %s  ? 
		ORDER BY comment_id %s
		LIMIT ?`, operation, order)
	rows, err := global.DB.Query(query, postId, targetId, steps)
	if err != nil {
		return []global.Comment{}, err
	}
	defer rows.Close()
	comments := make([]global.Comment, 0)
	for rows.Next() {
		var comment global.Comment
		err := rows.Scan(&comment.ID, &comment.PostID, &comment.UserID, &comment.Body, &comment.Image, &comment.TimeStamp)
		if err != nil {
			return nil, err
		}

		comments = append(comments, comment)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	if order == "ASC" {
		slices.Reverse(comments)
	}
	return comments, err
}

func GetComment(commentId int) (global.Comment, error) {
	query := `
		SELECT comment_id, post_id, user_id, body, COALESCE(image, '') AS image, created_at
		FROM post_comments
		WHERE comment_id = ?
	`
	var comment global.Comment
	err := global.DB.QueryRow(query, commentId).Scan(&comment.ID, &comment.PostID, &comment.UserID, &comment.Body, &comment.Image, &comment.TimeStamp)
	return comment, err
}

func UpdateComment(commentID int, body string) error {
	query := `
		UPDATE post_comments
		SET body = ?
		WHERE comment_id = ?
	`
	_, err := global.DB.Exec(query, body, commentID)
	return err
}
