package global

import "time"

const (
	TimeToDeleteMessage = 1 * time.Minute
	MaxFileSize         = 2_000_000
	UploadDir           = "./uploads"
)
