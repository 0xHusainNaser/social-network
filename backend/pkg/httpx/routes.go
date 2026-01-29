package httpx

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/follows"
	eventinteractions "social-network/pkg/groups/eventInteractions"
	"social-network/pkg/groups/events"
	groupchats "social-network/pkg/groups/groupChats"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/groups/groups"
	"social-network/pkg/middleware"
	"social-network/pkg/notifications"
	"social-network/pkg/posts"
	"social-network/pkg/users"
)

func Routes() {
	http.HandleFunc("/api/login", auth.LoginHandler)
	http.HandleFunc("/api/register", auth.RegisterHandler)
	http.HandleFunc("/api/verify", auth.VerifyHandler)
	http.HandleFunc("/api/image", auth.ImageHandler)
	http.HandleFunc("/api/resend", auth.ResendCodeHandler)

	http.HandleFunc("/api/groups", middleware.Apply(groups.GroupsHandler))
	http.HandleFunc("/api/chats", middleware.Apply(groupchats.HandleGroupChats))
	http.HandleFunc("/api/members", middleware.Apply(groupmembers.HandleMembers))
	http.HandleFunc("/api/notifications", middleware.Apply(notifications.NotificationsHandler))
	http.HandleFunc("/api/follows", middleware.Apply(follows.HandlerFollows))
	http.HandleFunc("/api/events", middleware.Apply(events.HandlerEvents))
	http.HandleFunc("/api/events/interactions", middleware.Apply(eventinteractions.HandlerEventInteractions))

	http.HandleFunc("/api/profile", middleware.Apply(users.ProfileHandler))
	http.HandleFunc("/api/createPost", middleware.Apply(posts.CreatePostHandler))
	http.HandleFunc("/api/posts", middleware.Apply(posts.PostsHandler)) // just for testing
	// http.HandleFunc("/api/userPosts", users.UserPostsHandler)
	http.HandleFunc("/api/newComment", posts.CreateComment)
	http.HandleFunc("/api/addLike", posts.AddLike)
}
