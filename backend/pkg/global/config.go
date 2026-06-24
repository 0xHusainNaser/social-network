// global/config.go

package global

import "time"

const (
	UploadDir    = "./uploads"
	TimeToExpire = 14 * 24 // hours
)

// editable in the config route
var (
	MaxFileSize         = int64(2_097_152) // bytes
	TimeToCleanLogs     = 1 * time.Minute  // should be ~1 hour if on production
	LogsLifeSpan        = "23 hours"       // should be ~30 days if on production
	TimeToDeleteMessage = 1 * time.Minute  // should be 2 hours
	NumberOfMaxLogs     = 2000             // should be 10k if on production // ? maybe?
	IsMaintenanceMode   = false
)
