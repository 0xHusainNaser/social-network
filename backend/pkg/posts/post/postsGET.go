package post

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// get All Public Posts
// 	{
//	// nil
// 	}
//
// get group Posts
//	must be in the group
// 	{
// 		groupId:1
// 	}
//
// get user posts
// 	{
// 		userId:1
// 	}
//
// get specific post
// 	{
// 		postId:1
// 	}
//
// info: the return posts, will contain public posts,
// 		 group posts if the user in the group,
//		 private posts if the user is following the author
//		 selected users posts, if the user is one of the selections
func handleGet(w http.ResponseWriter, r *http.Request) {
	var request global.GetPostsRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if request.PostID == 0 && request.UserID == 0 && request.GroupID == 0 { // fetch all public posts
		if err := getAllPublicPost(w, session.UserID); err != nil {
			return
		}
	} else if request.PostID == 0 && request.UserID != 0 && request.GroupID == 0 { // fetch all user posts
		if err := getUserPosts(w, r, request.UserID); err != nil {
			return
		}
	} else if request.PostID != 0 && request.UserID == 0 && request.GroupID == 0 { // fetch specific post
		if err := getPost(w, r, request.PostID); err != nil {
			return
		}
	} else if request.PostID == 0 && request.UserID == 0 && request.GroupID != 0 { // fetch all posts for one group
		if err := getGroupPosts(w, r, request.GroupID); err != nil {
			return
		}
	} else {
		responses.InvalidRequest(w, path)
		return
	}
}
