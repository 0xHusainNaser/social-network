package queries

import (
	"database/sql"
	"social-network/pkg/global"
	"strings"
)

func InsertPost(userId, groupId, privacy int, header, body, image string) error {

	groupValue := sql.NullInt64{Valid: false}
	if groupId != 0 {
		groupValue = sql.NullInt64{Int64: int64(groupId), Valid: true}
	}
	imageValue := sql.NullString{Valid: false}
	if image != "" {
		imageValue = sql.NullString{String: image, Valid: true}
	}

	_, err := global.DB.Exec(
		"INSERT INTO posts (user_id, group_id, header, body, image, privacy_level) VALUES (?, ?, ?, ?, ?, ?)",
		userId,
		groupValue,
		header,
		body,
		imageValue,
		privacy,
	)
	return err
}

func UpdatePost(value global.UpdatePostRequest, privacy int) error {
	query := "UPDATE posts SET "
	var args []any
	var sets []string
	if value.Header != "" {
		sets = append(sets, "header = ?")
		args = append(args, value.Header)
	}

	if value.Body != "" {
		sets = append(sets, "body = ?")
		args = append(args, value.Body)
	}

	if value.Privacy != "" {
		sets = append(sets, "privacy_level = ?")
		args = append(args, privacy)
	}
	query += strings.Join(sets, ", ")
	query += " WHERE post_id = ?"
	args = append(args, value.PostID)

	_, err := global.DB.Exec(query, args...)
	return err
}

func DeletePost(postId int) error {
	_, err := global.DB.Exec("DELETE FROM posts WHERE post_id = ?", postId)
	return err
}

func GetAllPublicPosts() ([]global.Post, error) {
	query := `
		SELECT post_id, user_id, header, body, COALESCE(image, '') AS image, privacy_level, created_at
		FROM posts
		WHERE privacy_level = 0 AND group_id IS NULL
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]global.Post, 0)
	for rows.Next() {
		var post global.Post
		if err := rows.Scan(&post.ID, &post.UserID, &post.Header, &post.Body, &post.Image, &post.Privacy, &post.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}
	return posts, nil
}

func GetUserPosts(userId int) ([]global.Post, error) {
	query := `
		SELECT post_id, user_id, COALESCE(group_id, 0) AS group_id, header, body, COALESCE(image, '') AS image, privacy_level, created_at
		FROM posts
		WHERE user_id = ?
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, userId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]global.Post, 0)
	for rows.Next() {
		var post global.Post
		if err := rows.Scan(&post.ID, &post.UserID, &post.GroupID, &post.Header, &post.Body, &post.Image, &post.Privacy, &post.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, nil
}
func GetUserPublicPosts(userId int) ([]global.Post, error) {
	query := `
		SELECT post_id, user_id, COALESCE(group_id, 0) AS group_id, header, body, COALESCE(image, '') AS image, privacy_level, created_at
		FROM posts
		WHERE user_id = ? AND privacy_level = 0
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, userId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]global.Post, 0)
	for rows.Next() {
		var post global.Post
		if err := rows.Scan(&post.ID, &post.UserID, &post.GroupID, &post.Header, &post.Body, &post.Image, &post.Privacy, &post.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, nil
}

func GetPost(postId int) (global.Post, error) {
	var post global.Post
	query := `
		SELECT post_id, user_id, COALESCE(group_id, 0) AS group_id, header, body, COALESCE(image, '') AS image, privacy_level, created_at
		FROM posts
		WHERE post_id = ?
	`
	err := global.DB.QueryRow(query, postId).Scan(&post.ID, &post.UserID, &post.GroupID, &post.Header, &post.Body, &post.Image, &post.Privacy, &post.CreatedAt)
	return post, err
}

func GetGroupPosts(groupId int) ([]global.Post, error) {
	query := `
		SELECT post_id, user_id, COALESCE(group_id, 0) AS group_id, header, body, COALESCE(image, '') AS image, privacy_level, created_at
		FROM posts
		WHERE group_id = ?
		ORDER BY created_at DESC
	`
	rows, err := global.DB.Query(query, groupId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]global.Post, 0)
	for rows.Next() {
		var post global.Post
		if err := rows.Scan(&post.ID, &post.UserID, &post.GroupID, &post.Header, &post.Body, &post.Image, &post.Privacy, &post.CreatedAt); err != nil {
			return nil, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, nil
}
