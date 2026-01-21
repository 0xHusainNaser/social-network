package global

import (
	"database/sql"
	"sync"
)

var DB *sql.DB

var (
	PendingUsers = make(map[string]PendingUser)
	Mu           sync.Mutex
)
