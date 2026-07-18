package httpx

import (
	"net/http"
	"social-network/pkg/administrator/config"
	"social-network/pkg/administrator/controlComments"
	"social-network/pkg/administrator/controlPosts"
	"social-network/pkg/administrator/controlUsers"
	admin_images "social-network/pkg/administrator/images"
	"social-network/pkg/administrator/maintenance"
	admin_messages "social-network/pkg/administrator/messages"
	"social-network/pkg/auth"
	"social-network/pkg/blocks"
	directmessages "social-network/pkg/directMessages"
	"social-network/pkg/follows"
	eventinteractions "social-network/pkg/groups/eventInteractions"
	"social-network/pkg/groups/events"
	groupchats "social-network/pkg/groups/groupChats"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/groups/groups"
	"social-network/pkg/intra"
	"social-network/pkg/logs"
	"social-network/pkg/middleware"
	"social-network/pkg/notifications"
	"social-network/pkg/posts/comments"
	"social-network/pkg/posts/post"
	"social-network/pkg/posts/reactions"
	"social-network/pkg/posts/uploads"
	"social-network/pkg/reports"
	"social-network/pkg/wssec"

	"social-network/pkg/users"
)

func Routes() {
	http.HandleFunc("/api/login", middleware.PublicApply(auth.LoginHandler))
	http.HandleFunc("/api/register", middleware.PublicApply(auth.RegisterHandler))
	http.HandleFunc("/api/verify", middleware.PublicApply(auth.VerifyHandler))
	http.HandleFunc("/api/resend", middleware.PublicApply(auth.ResendCodeHandler))
	http.HandleFunc("/api/logout", middleware.PublicApply(auth.LogoutHandler))
	http.HandleFunc("/api/login/intra", middleware.PublicApply(intra.IntraLoginHandler))
	http.HandleFunc("/api/register/intra", middleware.PublicApply(intra.IntraRegisterHandler))
	http.HandleFunc("/api/register/check", middleware.PublicApply(auth.QuickChecksHandler))

	http.HandleFunc("/api/groups", middleware.Apply(groups.GroupsHandler))
	http.HandleFunc("/api/chats", middleware.Apply(groupchats.HandleGroupChats))
	http.HandleFunc("/api/chats/images", middleware.Apply(groupchats.HandlerGroupChatImages))
	http.HandleFunc("/api/members", middleware.Apply(groupmembers.HandleMembers))
	http.HandleFunc("/api/notifications", middleware.Apply(notifications.NotificationsHandler))
	http.HandleFunc("/api/follows", middleware.Apply(follows.HandlerFollows))
	http.HandleFunc("/api/events", middleware.Apply(events.HandlerEvents))
	http.HandleFunc("/api/events/interactions", middleware.Apply(eventinteractions.HandlerEventInteractions))
	http.HandleFunc("/api/dms", middleware.Apply(directmessages.HandlerDirectMessages))
	http.HandleFunc("/api/dms/images", middleware.Apply(directmessages.HandlerDirectMessagesImage))
	http.HandleFunc("/api/ws", middleware.Apply(wssec.HandlerWebSocket))
	http.HandleFunc("/api/blocks", middleware.Apply(blocks.HandlerBlocks))
	http.HandleFunc("/api/reports", middleware.Apply(reports.HandlerReports))
	http.HandleFunc("/api/config/upload", middleware.Apply(uploads.GetUploadConfig))

	http.HandleFunc("/api/users", middleware.Apply(users.GetUsers))
	http.HandleFunc("/api/profile", middleware.Apply(users.ProfileHandler))
	http.HandleFunc("/api/posts", middleware.Apply(post.PostsHandler))
	http.HandleFunc("/api/posts/images", middleware.Apply(post.HandlerPostsImages))
	http.HandleFunc("/api/comments", middleware.Apply(comments.CommentsHandler))
	http.HandleFunc("/api/comments/images", middleware.Apply(comments.HandlerCommentImages))
	http.HandleFunc("/api/reactions", middleware.Apply(reactions.ReactionsHandler))
	// http.HandleFunc("/api/addLike", likes.AddLike)

	http.HandleFunc("/api/admin/reports", middleware.Apply(reports.HandlerReportsGet))
	http.HandleFunc("/api/admin/maintenance", middleware.Apply(maintenance.MaintenanceHandler))
	http.HandleFunc("/api/admin/messages", middleware.Apply(admin_messages.HandlerAdminMessages))
	http.HandleFunc("/api/admin/images", middleware.Apply(admin_images.HandlerAdminImages))
	// http.HandleFunc("/api/admin/users", middleware.Apply(admin_users.HandlerAdminUsers))
	http.HandleFunc("/api/admin/logs", middleware.Apply(logs.HandlerLogs))
	http.HandleFunc("/api/admin/users", middleware.Apply(controlUsers.ControlUsersHandler))
	http.HandleFunc("/api/admin/posts", middleware.Apply(controlPosts.ControlPostsHandler))
	http.HandleFunc("/api/admin/comments", middleware.Apply(controlComments.ControlPostsHandler))
	http.HandleFunc("/api/admin/config", middleware.Apply(config.ConfigHandler))
}
