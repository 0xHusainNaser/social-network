package reactions

import (
	"errors"
	"log"
	"net/http"
	"slices"
	"social-network/pkg/db/queries"
	"social-network/pkg/responses"
)

func addCommentReaction(w http.ResponseWriter, commentId, userId, reaction int) {
	if err := commentPrivacyValidator(w, commentId, userId); err != nil {
		return
	}
	if err := queries.AddCommentReaction(commentId, userId, reaction); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussCreated(w, path)
}

func getCommentReactions(w http.ResponseWriter, commentId, userId int) {
	if err := commentPrivacyValidator(w, commentId, userId); err != nil {
		return
	}
	reactions, err := queries.GetCommentReactions(commentId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, reactions, path)
}

func commentPrivacyValidator(w http.ResponseWriter, commentId, userId int) error {
	comment, err := queries.GetComment(commentId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	post, err := queries.GetPost(comment.PostID)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	if post.Privacy == 1 {
		followers, err := queries.GetFollowers(post.UserID)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return err
		}
		if !isFollower(userId, followers) && comment.UserID != userId {
			responses.Forbidden(w, path)
			return errors.New("Not Follower")
		}
	}
	if post.Privacy == 2 {
		selectedUsers, err := queries.GetSelectedUsers(post.ID)
		if err != nil {
			return err
		}
		if !slices.Contains(selectedUsers, userId) {
			responses.Forbidden(w, path)
			return errors.New("Not Selected")
		}
	}
	return nil
}

func addPostReaction(w http.ResponseWriter, postId, userId, reaction int) {
	if err := postPrivacyValidator(w, postId, userId); err != nil {
		return
	}
	if err := queries.AddPostReaction(postId, userId, reaction); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussCreated(w, path)

}

func getPostReactions(w http.ResponseWriter, postId, userId int) {
	if err := postPrivacyValidator(w, postId, userId); err != nil {
		return
	}
	reactions, err := queries.GetPostReactions(postId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, reactions, path)
}

func postPrivacyValidator(w http.ResponseWriter, postId, userId int) error {
	post, err := queries.GetPost(postId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	if post.Privacy == 1 {
		followers, err := queries.GetFollowers(post.UserID)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return err
		}
		if !isFollower(userId, followers) && post.UserID != userId {
			responses.Forbidden(w, path)
			return errors.New("Not Follower")
		}
	}
	if post.Privacy == 2 {
		selectedUsers, err := queries.GetSelectedUsers(postId)
		if err != nil {
			return err
		}
		if !slices.Contains(selectedUsers, userId) {
			responses.Forbidden(w, path)
			return errors.New("Not Selected")
		}
	}
	return nil
}

func reactionConvertor(reaction string) int {
	if reaction == "like" {
		return 1
	}
	if reaction == "dislike" {
		return 2
	}
	return -1
}

func isFollower(userID int, followers map[int]string) bool {
	for id, _ := range followers {
		if userID == id {
			return true
		}
	}
	return false
}
