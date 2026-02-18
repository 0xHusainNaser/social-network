package reports

import (
	"net/http"
	"social-network/pkg/responses"
)

const path = "Reports"

func HandlerReports(w http.ResponseWriter, r *http.Request) {
	switch r.Method {
	case http.MethodPost:
		handlePost(w, r)
	default:
		responses.InvalidMethod(w, path)
	}
}
