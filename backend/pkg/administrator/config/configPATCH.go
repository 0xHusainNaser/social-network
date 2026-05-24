// configPATCH.go

package config

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/global"
	"social-network/pkg/responses"
	"strconv"
	"time"
)

var defaults = map[string]int{
	"MaxFileSize":         int(global.MaxFileSize),
	"TimeToCleanLogs":     int(global.TimeToCleanLogs.Minutes()),
	"TimeToDeleteMessage": int(global.TimeToDeleteMessage.Minutes()),
	"LogsLifeSpan":        ttoi(global.LogsLifeSpan),
	"NumberOfMaxLogs":     global.NumberOfMaxLogs,
}

const (
	minFileSize = 1024 * 2         // 2KB
	maxFileSize = 1024 * 1024 * 50 // 50MB

	minTimeToCleanLogs = 5       // minutes
	maxTimeToCleanLogs = 60 * 24 // 1 day

	maxTimeToDeleteMessage = 60 * 24 * 30 // 1 month

	minLogsLifeSpan = 1           // hour
	maxLogsLifeSpan = 24 * 30 * 6 // 6 months

	minNumberOfMaxLogs = 20
	maxNumberOfMaxLogs = 500_000

	zeroCode = -2
)

// to change the server's original config
//
// must be an admin or above
//
// any zero like value will be ignored
//
// any negative value will set the value back to its default
//
//	{
//		"maxFileSize":0,
//		"timeToCleanLogs":0,
//		"timeToDeleteMessage":0,
//		"logsLifeSpan":0,
//		"numberOfMaxLogs":0,
//	}
func handelPatch(w http.ResponseWriter, r *http.Request) {
	var request Config
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}

	if request.MaxFileSize != 0 {
		if request.MaxFileSize < 0 {
			request.MaxFileSize = defaults["MaxFileSize"]
		} else if request.MaxFileSize > maxFileSize || request.MaxFileSize < minFileSize {
			responses.InvalidRequest(w, path)
			return
		}
	} else {
		request.MaxFileSize = int(global.MaxFileSize)
	}

	if request.TimeToCleanLogs != 0 {
		if request.TimeToCleanLogs < 0 {
			request.TimeToCleanLogs = defaults["TimeToCleanLogs"]
		} else if request.TimeToCleanLogs > maxTimeToCleanLogs {
			responses.InvalidRequest(w, path)
			return
		}
	} else {
		request.TimeToCleanLogs = int(global.TimeToCleanLogs.Minutes())
	}

	if request.TimeToDeleteMessage != 0 {
		if request.TimeToDeleteMessage < 0 {
			if request.TimeToDeleteMessage == zeroCode {
				request.TimeToDeleteMessage = 0
			} else {
				request.TimeToDeleteMessage = defaults["TimeToDeleteMessage"]
			}
		} else if request.TimeToDeleteMessage > maxTimeToDeleteMessage {
			responses.InvalidRequest(w, path)
			return
		}
	} else {
		request.TimeToDeleteMessage = int(global.TimeToDeleteMessage.Minutes())
	}

	if request.LogsLifeSpan != 0 {
		if request.LogsLifeSpan < 0 {
			request.LogsLifeSpan = defaults["LogsLifeSpan"]
		} else if request.LogsLifeSpan > maxLogsLifeSpan {
			responses.InvalidRequest(w, path)
			return
		}
	} else {
		request.LogsLifeSpan = ttoi(global.LogsLifeSpan)
	}

	if request.NumberOfMaxLogs != 0 {
		if request.NumberOfMaxLogs < 0 {
			request.NumberOfMaxLogs = defaults["NumberOfMaxLogs"]
		} else if request.NumberOfMaxLogs > maxNumberOfMaxLogs || request.NumberOfMaxLogs < minNumberOfMaxLogs {
			responses.InvalidRequest(w, path)
			return
		}
	} else {
		request.NumberOfMaxLogs = global.NumberOfMaxLogs
	}

	global.MaxFileSize = int64(request.MaxFileSize)
	global.TimeToCleanLogs = time.Minute * time.Duration(request.TimeToCleanLogs)
	global.TimeToDeleteMessage = time.Minute * time.Duration(request.TimeToDeleteMessage)
	global.LogsLifeSpan = strconv.Itoa(request.LogsLifeSpan) + " hours"
	global.NumberOfMaxLogs = request.NumberOfMaxLogs

	responses.SuccussOK(w, path)
}
