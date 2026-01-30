package reactions

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/responses"
)

func addCommentReaction(w http.ResponseWriter, commentId, userId, reaction int) error {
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
	if err = queries.AddCommentReaction(commentId, userId, reaction); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	responses.SuccussCreated(w, path)
	return nil
}

func getCommentReactions(w http.ResponseWriter, commentId, userId int) {
	comment, err := queries.GetComment(commentId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	post, err := queries.GetPost(comment.PostID)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	if post.Privacy == 1 {
		followers, err := queries.GetFollowers(post.UserID)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return
		}
		if !isFollower(userId, followers) && comment.UserID != userId {
			responses.Forbidden(w, path)
			return
		}
	}
	reactions, err := queries.GetCommentReactions(commentId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, reactions, path)
}
