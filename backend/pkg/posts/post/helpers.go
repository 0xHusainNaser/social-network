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
	"strconv"
	"strings"
)

func isValidPatch(request global.UpdatePostRequest, privacy int, post global.Post) (string, bool) {
	message := "There's no changes"
	if request.Header != "" && !auth.IsValidHeader(request.Header) {
		return "error Content", false
	}
	if request.Body != "" && !auth.IsValidBody(request.Body) {
		return "error body", false
	}
	if request.Privacy != "" && !auth.IsValidPrivacy(request.Privacy) {
		return "error privacy", false
	}

	if request.Header == "" && request.Body == "" && request.Privacy == "" {
		return message, false
	}
	changed := false

	if request.Header != "" && request.Header != post.Header {
		changed = true
	}
	if request.Body != "" && request.Body != post.Body {
		changed = true
	}
	if request.Privacy != "" && (privacy != post.Privacy || privacy == 2) {
		changed = true
	}

	if !changed {
		return message, false
	}

	return "", true
}

func getAllPublicPost(w http.ResponseWriter, userId int) error {
	publicPosts, err := queries.GetAllPublicPosts(userId)
	publicPosts = getCommentsAndReactions(publicPosts)

	if err != nil {
		log.Println(path, ", 1: ", err)
		responses.DBError(w, err, path)
		return err
	}
	responses.SuccussFetch(w, publicPosts, path)
	return nil
}

func getCommentsAndReactions(posts []global.Post) []global.Post {
	for i := range posts {
		comments, _ := queries.GetPostComments(posts[i].ID)
		for j := range comments {
			reactions, _ := queries.GetCommentReactions(comments[j].ID)
			comments[j].Reactions = reactions
		}
		posts[i].Comment = comments

		reactions, _ := queries.GetPostReactions(posts[i].ID)
		posts[i].Reactions = reactions
	}
	return posts
}

func getUserPosts(w http.ResponseWriter, r *http.Request, userId int) error {
	session, _ := middleware.AuthMW(r)
	if userId == session.UserID {
		userPosts, err := queries.GetUserPosts(userId)
		userPosts = getCommentsAndReactions(userPosts)
		if err != nil {
			log.Println(path, ": ", err)
			responses.DBError(w, err, path)
			return err
		}
		responses.SuccussFetch(w, userPosts, path)
	} else {
		userPosts, err := queries.GetUserPublicPosts(session.UserID, userId)
		userPosts = getCommentsAndReactions(userPosts)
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
	post = getCommentsAndReactions([]global.Post{post})[0]
	followers, err := queries.GetFollowers(session.UserID)
	_, isFollower := followers[session.UserID]
	if (post.Privacy == 1 && (session.UserID != post.UserID && !isFollower)) || (post.Privacy == 2 && !slices.Contains(post.SelectedUsersID, session.UserID)) {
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
	groupPosts = getCommentsAndReactions(groupPosts)
	responses.SuccussFetch(w, groupPosts, path)
	return nil
}

func privacyConvertor(privacy string) int {
	if privacy == "private" {
		return 1
	} else if privacy == "selected_users" {
		return 2
	}
	return 0
}

func groupConvertor(w http.ResponseWriter, groupIdRequest string, userId int) (int, error) {
	if groupIdRequest == "" {
		return 0, nil
	}
	groupId, err := strconv.Atoi(groupIdRequest)
	if err != nil {
		responses.InvalidRequest(w, path)
		return -1, err
	}
	members, err := queries.GetGroupMembers(groupId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return -1, err
	}
	if !groupmembers.IsMember(userId, members) {
		responses.Forbidden(w, path)
		return -1, errors.New("Not Member")
	}
	return groupId, nil
}

func getAllowedUsers(selectedUsers string) ([]int, error) {
	if selectedUsers == "" {
		return []int{}, errors.New("No users selected")
	}
	var users []int
	selectedUsersArray := strings.Split(selectedUsers, ",")
	for _, ids := range selectedUsersArray {
		id, err := strconv.Atoi(ids)
		if err != nil {
			return []int{}, err
		}
		users = append(users, id)
	}
	return users, nil
}
