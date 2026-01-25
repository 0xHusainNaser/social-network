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
	PostRecation    = "Post"
	CommentReaction = "Comment"
)
