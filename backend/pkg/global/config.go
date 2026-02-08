package global

import "time"

const (
	TimeToDeleteMessage = 1 // minutes
	MaxFileSize         = 2_000_000
	UploadDir           = "./uploads"

	// used in websocket
	PingPeriod  = 2 * time.Second // please make 1 minute
	PingTimeOut = 2 * time.Second
)
