// configGET.go

package config

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/global"
	"social-network/pkg/responses"
	"strconv"
	"strings"
)

// to get the current config,
// must be an admin or above
//
// if logsLifeSpan returns a -1, then an error happen
//
// data types:
//
// maxFileSize 			- bytes,
// timeToCleanLogs 		- minutes,
// timeToDeleteMessage 	- minutes,
// logsLifeSpan 		- hours,
func handelGet(w http.ResponseWriter, r *http.Request) {
	var config Config
	config.MaxFileSize = int(global.MaxFileSize)
	config.TimeToCleanLogs = int(global.TimeToCleanLogs.Minutes())
	config.TimeToDeleteMessage = int(global.TimeToDeleteMessage.Minutes())
	config.LogsLifeSpan = ttoi(global.LogsLifeSpan)
	config.NumberOfMaxLogs = global.NumberOfMaxLogs
	responses.SuccussFetch(w, config, path)
}

// as in time to int
//
// returns -1 if an error occurs
func ttoi(t string) int {
	parts := strings.Split(global.LogsLifeSpan, " ")
	if len(parts) != 2 {
		err := errors.New("invalid logsLifeSpan internally")
		log.Printf("error %s:{ cnf1 } - %v", path, err)
		return -1
	}
	n, err := strconv.Atoi(parts[0])
	if err != nil {
		log.Printf("error %s:{ cnf2 } - %v", path, err)
		return -1
	}
	return n
}
