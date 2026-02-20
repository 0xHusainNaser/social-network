package global

import "time"

const (
	TimeToDeleteMessage = 1 * time.Minute // should be 2 hours
	MaxFileSize         = 2_000_000
	UploadDir           = "./uploads"
	TimeToCleanLogs     = 1 * time.Minute // should be ~1 hour if on production
	LogsLifeSpan        = "23 hours"       // should be ~30 days if on production
	NumberOfMaxLogs     = 2000             // should be 10k if on production // ? maybe?
)

var (
	IsMaintenanceMode = false
)
