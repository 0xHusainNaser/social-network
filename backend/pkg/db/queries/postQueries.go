package queries

import (
	"database/sql"
	"social-network/pkg/global"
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

func DeletePost(postId int) error {
	_, err := global.DB.Exec("DELETE FROM posts WHERE post_id = ?", postId)
	return err
}

func GetAllPublicPosts() ([]global.PublicPosts, error) {
	rows, err := global.DB.Query("SELECT u.username, p.header, p.body, COALESCE(p.image, '') AS image,p.created_at FROM posts p JOIN users u ON u.user_id = p.user_id WHERE p.privacy_level = 0 AND p.group_id IS NULL ORDER BY p.post_id DESC")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]global.PublicPosts, 0)
	for rows.Next() {
		var post global.PublicPosts
		if err := rows.Scan(&post.Username, &post.Header, &post.Body, &post.Image, &post.CreatedAt); err != nil {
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
	rows, err := global.DB.Query("SELECT header, body, COALESCE(image, '') AS image, privacy_level, created_at FROM posts WHERE user_id = ? ORDER BY post_id DESC", userId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	posts := make([]global.Post, 0)
	for rows.Next() {
		var post global.Post
		if err := rows.Scan(&post.Header, &post.Body, &post.Image, &post.Privacy, &post.CreatedAt); err != nil {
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
		SELECT user_id, header, body, COALESCE(image, '') AS image, privacy_level, created_at
		FROM posts
		WHERE post_id = ?
	`
	err := global.DB.QueryRow(query, postId).Scan(&post.UserID, &post.Header, &post.Body, &post.Image, &post.Privacy, &post.CreatedAt)
	return post, err
}
