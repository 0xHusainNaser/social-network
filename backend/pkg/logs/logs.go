package logs

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Logs"

func HandlerLogs(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodPut:
		handleGet(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}
