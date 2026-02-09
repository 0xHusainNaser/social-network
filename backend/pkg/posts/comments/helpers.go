package comments

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/responses"
)

func checkForBlockedComments(comments []global.Comment, userID int) ([]global.Comment, error) {
	blockings, err1 := queries.GetBlockings(userID)
	blockers, err2 := queries.GetBlockers(userID)
	if err1 != nil || err2 != nil {
		log.Println("error - ", err1, "-", err2)
		return nil, errors.New(err1.Error() + " - " + err2.Error())
	}
	filteredComments := make([]global.Comment, 0)
	for _, comment := range comments {
		_, exists1 := blockings[comment.UserID]
		_, exists2 := blockers[comment.UserID]
		if !exists1 && !exists2 {
			filteredComments = append(filteredComments, comment)
		}
	}
	return filteredComments, nil
}

func CommentPrivacyValidator(w http.ResponseWriter, commentId, userId int) error {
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
		if _, exists := followers[userId]; !exists {
			responses.Forbidden(w, path)
			return errors.New("Not Follower - Private Post")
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
