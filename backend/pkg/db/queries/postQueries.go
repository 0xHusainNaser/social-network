package queries

import (
	"database/sql"
	"social-network/pkg/global"
	"strings"
)

func InsertPost(userId, groupId int, title, content, image, privacy string) (error, string, bool) {
	var err error
	var privacyLevel int
	privacy = strings.ToLower(strings.TrimSpace(privacy))
	if privacy != "" {
		switch privacy {
		case "public":
			privacyLevel = 0
		case "private":
			privacyLevel = 1
		case "selected_users":
			privacyLevel = 2
		default:
			return err, "Incorrect Privacy", false
		}
	}

	groupValue := sql.NullInt64{Valid: false}
	if groupId != 0 {
		groupValue = sql.NullInt64{Int64: int64(groupId), Valid: true}
	}

	imageValue := sql.NullString{Valid: false}
	if image != "" {
		imageValue = sql.NullString{String: image, Valid: true}
	}

	if _, err = global.DB.Exec(
		"INSERT INTO posts (user_id, group_id, header, body, image, privacy_level) VALUES (?, ?, ?, ?, ?, ?)",
		userId,
		groupValue,
		title,
		content,
		imageValue,
		privacyLevel,
	); err != nil {
		return err, "Inserting Post", false
	}
	return nil, "", true
}

func DeletePost(postId int) error {
	_, err := global.DB.Exec("DELETE FROM posts WHERE post_id = ?", postId)
	return err
}

func GetAllPublicPosts() ([]global.PublicPosts, error) {
	rows, err := global.DB.Query("SELECT u.username, p.header, p.body, COALESCE(p.image, '') AS image,p.created_at FROM posts p JOIN users u ON u.user_id = p.user_id WHERE p.privacy_level = 0 AND p.group_id IS NULL ORDER BY p.post_id DESC")
	if err != nil {
		return []global.PublicPosts{}, err
	}
	defer rows.Close()

	posts := make([]global.PublicPosts, 0)
	for rows.Next() {
		var post global.PublicPosts
		if err := rows.Scan(&post.Username, &post.Title, &post.Content, &post.Image, &post.CreatedAt); err != nil {
			return []global.PublicPosts{}, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return []global.PublicPosts{}, err
	}
	return posts, nil
}

func GetUserPosts(userId int) ([]global.UserPosts, error) {
	rows, err := global.DB.Query("SELECT header, body, COALESCE(image, '') AS image, privacy_level, created_at FROM posts WHERE user_id = ? ORDER BY post_id DESC", userId)
	if err != nil {
		return []global.UserPosts{}, err
	}
	defer rows.Close()

	posts := make([]global.UserPosts, 0)
	for rows.Next() {
		var post global.UserPosts
		if err := rows.Scan(&post.Title, &post.Content, &post.Image, &post.Privacy, &post.CreatedAt); err != nil {
			return []global.UserPosts{}, err
		}
		posts = append(posts, post)
	}

	if err := rows.Err(); err != nil {
		return []global.UserPosts{}, err
	}

	return posts, nil
}
