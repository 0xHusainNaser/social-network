package reactions

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	groupmembers "social-network/pkg/groups/groupMembers"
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

	// checking if the post was in a group.
	// if so, then we check if he is in the given group,
	// if not, we check if the user blocked him or not.
	if post.GroupID != 0 {
		membersFetch, err := queries.GetGroupMembers(post.GroupID)
		if err != nil {
			log.Printf("error %s:{ LD } - %v", path, err)
			responses.DBError(w, err, path)
			return err
		}
		if !groupmembers.IsMember(userId, membersFetch) {
			err := errors.New("Not a member of the group that the post was posted in")
			log.Printf("error %s:{ LDS } - %v", path, err)
			responses.Forbidden(w, path)
			return err
		}
	} else if responses.BlockCheck(w, path, userId, post.UserID) {
		err := errors.New("User Blocked")
		log.Printf("error %s:{ LKW } - %v", path, err)
		return err
	}

	// if the commenter is blocked by or is blocking the user
	if responses.BlockCheck(w, path, userId, comment.UserID) {
		err := errors.New("User Blocked")
		log.Printf("error %s:{ LKG } - %v", path, err)
		return err
	}

	return nil
}

func addPostReaction(w http.ResponseWriter, postId, userId, reaction int) {
	if err := PostPrivacyValidator(w, postId, userId); err != nil {
		return
	}
	if err := queries.AddPostReaction(postId, userId, reaction); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussCreated(w, path)

}

func PostPrivacyValidator(w http.ResponseWriter, postId, userId int) error {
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

	// checking if the post was in a group.
	// if so, then we check if he is in the given group,
	// if not, we check if the user blocked him or not.
	if post.GroupID != 0 {
		membersFetch, err := queries.GetGroupMembers(post.GroupID)
		if err != nil {
			log.Printf("error %s:{ MD } - %v", path, err)
			responses.DBError(w, err, path)
			return err
		}
		if !groupmembers.IsMember(userId, membersFetch) {
			err := errors.New("Not a member of the group that the post was posted in")
			log.Printf("error %s:{ MDS } - %v", path, err)
			responses.Forbidden(w, path)
			return err
		}
	} else if responses.BlockCheck(w, path, userId, post.UserID) {
		err := errors.New("User Blocked")
		log.Printf("error %s:{ MLKX } - %v", path, err)
		return err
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

// we have this in the follows pkg. maybe its private tho.
func isFollower(userID int, followers map[int]string) bool {
	for id, _ := range followers {
		if userID == id {
			return true
		}
	}
	return false
}
