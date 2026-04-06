// config.go
package config

import (
	"net/http"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

const path = ""

type Config struct {
	MaxFileSize         int `json:"maxFileSize"`         // in bytes
	TimeToCleanLogs     int `json:"timeToCleanLogs"`     // in minutes
	TimeToDeleteMessage int `json:"timeToDeleteMessage"` // in minutes
	LogsLifeSpan        int `json:"logsLifeSpan"`        // in hours
	NumberOfMaxLogs     int `json:"numberOfMaxLogs"`
}

func ConfigHandler(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	if !middleware.IsAdmin(session.UserID) {
		responses.Forbidden(w, path)
		return
	}

	switch r.Method {
	case http.MethodGet:
		handelGet(w, r)
	case http.MethodPatch:
		handelPatch(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}
