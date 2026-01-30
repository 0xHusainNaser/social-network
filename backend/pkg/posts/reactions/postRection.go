package reactions

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/responses"
)

func addPostReaction(w http.ResponseWriter, postId, userId, reaction int) error {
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
			return errors.New("Not follower")
		}
	}
	if err = queries.AddPostReaction(postId, userId, reaction); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	responses.SuccussCreated(w, path)
	return nil
}
