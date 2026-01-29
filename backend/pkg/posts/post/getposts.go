package post

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

func getAllPublicPost(w http.ResponseWriter) error {
	publicPosts, err := queries.GetAllPublicPosts()
	if err != nil {
		log.Println(path, ", 1: ", err)
		responses.DBError(w, err, path)
		return err
	}
	responses.SuccussFetch(w, publicPosts, path)
	return nil
}

func getUserPosts(w http.ResponseWriter, r *http.Request, userId int) error {
	session, _ := middleware.AuthMW(r)
	if userId == session.UserID {
		userPosts, err := queries.GetUserPosts(userId)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return err
		}
		responses.SuccussFetch(w, userPosts, path)
	} else {
		userPosts, err := queries.GetUserPublicPosts(userId)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return err
		}
		responses.SuccussFetch(w, userPosts, path)
	}
	return nil
}

func getPost(w http.ResponseWriter, r *http.Request, postId int) error {
	session, _ := middleware.AuthMW(r)
	post, err := queries.GetPost(postId)
	if session.UserID != post.UserID && post.Privacy == 1 {
		responses.Forbidden(w, path)
		return err
	}
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}

	responses.SuccussFetch(w, post, path)
	return nil
}

func getGroupPosts(w http.ResponseWriter, r *http.Request, groupId int) error {
	session, _ := middleware.AuthMW(r)
	members, err := queries.GetGroupMembers(groupId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	if !groupmembers.IsMember(session.UserID, members) {
		responses.Forbidden(w, path)
		return errors.New("Not Member")
	}
	groupPosts, err := queries.GetGroupPosts(groupId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	responses.SuccussFetch(w, groupPosts, path)
	return nil
}
