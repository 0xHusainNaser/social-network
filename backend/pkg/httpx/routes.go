package httpx

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/posts"
	"social-network/pkg/users"
)

func Routes() {
	http.HandleFunc("/api/login", auth.LoginHandler)
	http.HandleFunc("/api/register", auth.RegisterHandler)
	http.HandleFunc("/api/verify", auth.VerifyHandler)
	http.HandleFunc("/api/image", auth.ImageHandler)
	http.HandleFunc("/api/resend", auth.ResendCodeHandler)

	http.HandleFunc("/api/profile", users.ProfileHandler)
	http.HandleFunc("/api/createPost", posts.CreatePostHandler)
	http.HandleFunc("/api/posts", posts.PostsHandler) // just for testing

	// http.HandleFunc("/api/userPosts", users.UserPostsHandler)
	http.HandleFunc("/api/newComment", posts.CreateComment)
	http.HandleFunc("/api/addLike", posts.AddLike)
}
