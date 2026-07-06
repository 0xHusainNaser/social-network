package post

import (
	"errors"
	"log"
	"net/http"
	"slices"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get All Public Posts
//
//		{
//		// nil
//	 	"targetId":0,
//		"steps": -32
//		}
//
// get group Posts
//
//		must be in the group
//		{
//			"groupId":1,
//	 		"targetId":0,
//			"steps": -32
//		}
//
// get user posts
//
//	{
//		"userId":1,
//		"targetId":0,
//		"steps": -32
//	}
//
// get specific post
//
//	{
//		"postId":1
//	}
//
// info: the return posts, will contain public posts,
//
//	group posts if the user in the group,
//	private posts if the user is following the author
//	selected users posts, if the user is one of the selections
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.GetPostsRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if request.PostID == 0 && request.UserID == 0 && request.GroupID == 0 && request.Steps != 0 { // fetch all public posts
		if err := getAllPublicPost(w, session.UserID, request.TargetID, request.Steps); err != nil {
			return
		}
	} else if request.PostID == 0 && request.UserID != 0 && request.GroupID == 0 { // fetch all user posts
		if err := getUserPosts(w, r, request.UserID, request.TargetID, request.Steps); err != nil {
			return
		}
	} else if request.PostID != 0 && request.UserID == 0 && request.GroupID == 0 { // fetch specific post
		if err := getPost(w, r, request.PostID); err != nil {
			return
		}
	} else if request.PostID == 0 && request.UserID == 0 && request.GroupID != 0 { // fetch all posts for one group
		if err := getGroupPosts(w, r, request.GroupID, request.TargetID, request.Steps); err != nil {
			return
		}
	} else {
		responses.InvalidRequest(w, path)
		return
	}
}

func getUserPosts(w http.ResponseWriter, r *http.Request, userId, targetId, steps int) error {
	session, _ := middleware.AuthMW(r)
	if userId == session.UserID {
		userPosts, err := queries.GetUserPosts(userId, targetId, steps)
		userPosts = getReactions(userPosts, session.UserID)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return err
		}
		responses.SuccussFetch(w, preparePosts(userPosts), path)
	} else {
		userPosts, err := queries.GetUserPublicPosts(session.UserID, userId, targetId, steps)
		userPosts = getReactions(userPosts, session.UserID)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return err
		}
		responses.SuccussFetch(w, preparePosts(userPosts), path)
	}
	return nil
}

func getAllPublicPost(w http.ResponseWriter, userId, targetId, steps int) error {
	publicPosts, err := queries.GetAllPublicPosts(userId, targetId, steps)
	publicPosts = getReactions(publicPosts, userId)

	if err != nil {
		log.Println(path, ", 1: ", err)
		responses.DBError(w, err, path)
		return err
	}
	filteredPosts, err := checkForBlockedPosts(publicPosts, userId)
	if err != nil {
		log.Printf("error %s:{ H } - %v", path, err)
		responses.InternalError(w, err, path)
		return err
	}
	responses.SuccussFetch(w, preparePosts(filteredPosts), path)
	return nil
}

// this really needs to be cleaned
func getPost(w http.ResponseWriter, r *http.Request, postId int) error {
	session, _ := middleware.AuthMW(r)
	post, err := queries.GetPost(postId)
	if err != nil {
		log.Printf("error %s:{ POI } - %v", path, err)
		responses.DBError(w, err, path)
		return err
	}
	post = getCommentsAndReactions([]global.Post{post}, session.UserID)[0]
	posts, err := checkForBlockedPosts([]global.Post{post}, session.UserID)
	if err != nil {
		log.Printf("error %s:{ LAD } - %v", path, err)
		responses.DBError(w, err, path)
		return err
	}
	if len(posts) != 1 {
		err := errors.New("Blocked By Author")
		log.Printf("error %s:{ MIK } - %v", path, err)
		responses.Blocked(w, path)
		return err
	}
	post = posts[0]
	followers, err := queries.GetFollowers(session.UserID)
	_, isFollower := followers[session.UserID]
	log.Println(post.UserID, ":", session.UserID)
	if (post.Privacy == 1 && (session.UserID != post.UserID && !isFollower)) || (post.Privacy == 2 && !slices.Contains(post.SelectedUsersID, session.UserID) && post.UserID != session.UserID) {
		log.Println("err:")
		responses.Forbidden(w, path)
		return err
	}
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}

	responses.SuccussFetch(w, preparePosts([]global.Post{post})[0], path)
	return nil
}

func getGroupPosts(w http.ResponseWriter, r *http.Request, groupId, targetId, steps int) error {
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
	groupPosts, err := queries.GetGroupPosts(groupId, targetId, steps)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return err
	}
	groupPosts = getReactions(groupPosts, session.UserID)
	responses.SuccussFetch(w, preparePosts(groupPosts), path)
	return nil
}
