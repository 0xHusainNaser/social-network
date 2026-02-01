package global

import (
	"database/sql"
	"sync"
)

var DB *sql.DB

var (
	PendingUsers  = make(map[string]PendingUser)
	PendingImages = make(map[string]ImageRequest)
	Mu            sync.Mutex
)

const (
	PostReaction    = "Post"
	CommentReaction = "Comment"
)
// notification types
const (
	GroupRequest = "request"
	GroupInvite = "invite"
	FollowRequest = "follow_request"
	EventNotification = "event"
)

// Privacy Levels
const (
	Private = 1
	Public = 0
)
