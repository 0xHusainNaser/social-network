package queries

import (
	"database/sql"
	"log"
	"math"
	"social-network/pkg/global"
	"strconv"
	"strings"
)

func InsertPost(post global.CreatePost) (sql.Result, error) {

	groupValue := sql.NullInt64{Valid: false}
	if post.GroupID != 0 {
		groupValue = sql.NullInt64{Int64: int64(post.GroupID), Valid: true}
	}
	imageValue := sql.NullString{Valid: false}
	if post.Image.Name != "" {
		imageValue = sql.NullString{String: post.Image.Name, Valid: true}
	}

	res, err := global.DB.Exec(
		"INSERT INTO posts (user_id, group_id, header, body, image, privacy_level) VALUES (?, ?, ?, ?, ?, ?)",
		post.UserID,
		groupValue,
		post.Header,
		post.Body,
		imageValue,
		post.Privacy,
	)
	if err != nil {
		return nil, err
	}
	if len(post.SelectedUsersID) != 0 {
		postId, err := res.LastInsertId()
		if err != nil {
			return nil, err
		}
		if err = InsertAllowedUsers(int(postId), post.SelectedUsersID); err != nil {
			return nil, err
		}
	}
	return res, nil
}

func InsertAllowedUsers(postId int, usersIds []int) error {
	query := `
		INSERT INTO post_allowed_users (post_id, user_id) VALUES (?, ?)
	`
	for _, id := range usersIds {
		log.Println("Ids: ", id)
		if _, err := global.DB.Exec(query, postId, id); err != nil {
			return err
		}
	}
	return nil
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
	if err != nil {
		return err
	}
	if privacy != 2 {
		users, err := GetSelectedUsers(value.PostID)
		if len(users) > 0 && err == nil {
			err = deleteAllowdUsers(value.PostID)
			if err != nil {
				return err
			}
		}
	}
	if len(value.SelectedUsersID) != 0 {
		err = deleteAllowdUsers(value.PostID)
		if err != nil {
			return err
		}
		err = InsertAllowedUsers(value.PostID, value.SelectedUsersID)
		if err != nil {
			return err
		}
	}
	return nil
}

func DeletePost(postId int) error {
	_, err := global.DB.Exec("DELETE FROM posts WHERE post_id = ?", postId)
	return err
}

func GetAllPublicPosts(requesterId, targetID, steps int) ([]global.Post, error) {
	order := "ASC"
	opperation := ">"
	if steps < 0 {
		opperation = "<"
		order = "DESC"
	}
	steps = int(math.Abs(float64(steps)))
	query := `
		SELECT p.post_id, p.user_id, COALESCE(p.group_id, 0) AS group_id,
		       p.header, p.body, COALESCE(p.image, '') AS image,
		       p.privacy_level, p.created_at
		FROM posts p
		WHERE
			(p.user_id = ?
			OR (
				(p.privacy_level = 0 AND p.group_id IS NULL)
				OR (p.privacy_level = 2 AND EXISTS (
					SELECT 1
					FROM post_allowed_users au
					WHERE au.post_id = p.post_id AND au.user_id = ?
				))
				OR (p.privacy_level = 1 AND EXISTS (
					SELECT 1
					FROM follows f
					WHERE f.followed_id = p.user_id AND f.follower_id = ?
				))
			)) AND
			 p.post_id ` + opperation + " ? " +
		"ORDER BY p.post_id " + order +
		" LIMIT ?"

	rows, err := global.DB.Query(query, requesterId, requesterId, requesterId, targetID, strconv.Itoa(steps))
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

		selectedUsers, err := GetSelectedUsers(post.ID)
		if err != nil {
			return nil, err
		}
		post.SelectedUsersID = selectedUsers

		posts = append(posts, post)
	}
	
	return posts, rows.Err()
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
func GetUserPublicPosts(reciverId, requesterId int) ([]global.Post, error) {
	query := `
		SELECT p.post_id, p.user_id, COALESCE(p.group_id, 0) AS group_id, p.header, p.body, COALESCE(p.image, '') AS image, p.privacy_level, p.created_at
		FROM posts p
		LEFT JOIN post_allowed_users au ON au.post_id = p.post_id
		LEFT JOIN follows f ON f.followed_id = p.user_id
		WHERE p.user_id = ? AND (
			p.privacy_level = 0
			OR (p.privacy_level = 2 AND au.user_id = ?)
			OR (p.privacy_level = 1 AND f.follower_id = ?)
		)
		ORDER BY p.created_at DESC
	`
	rows, err := global.DB.Query(query, requesterId, reciverId, reciverId)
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
		selectedUsers, err := GetSelectedUsers(post.ID)
		if err != nil {
			return nil, err
		}
		post.SelectedUsersID = selectedUsers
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

	post.SelectedUsersID, err = GetSelectedUsers(post.ID)
	// post.SelectedUsersID = selectedUsers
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

func GetSelectedUsers(postId int) ([]int, error) {
	query := `
		SELECT user_id
		FROM post_allowed_users
		WHERE post_id = ?
	`
	rows, err := global.DB.Query(query, postId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	users := make([]int, 0)
	for rows.Next() {
		var userId int
		if err = rows.Scan(&userId); err != nil {
			return nil, err
		}
		users = append(users, userId)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}
	return users, nil
}

func deleteAllowdUsers(postId int) error {
	query := `
		DELETE FROM post_allowed_users
		WHERE post_id = ?
	`
	_, err := global.DB.Exec(query, postId)
	return err
}
