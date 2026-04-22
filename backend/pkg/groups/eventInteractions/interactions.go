package eventinteractions

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "EventInteractions"

func HandlerEventInteractions(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodPut:
		handleGet(w, r)
	case http.MethodPost:
		handlePost(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}
