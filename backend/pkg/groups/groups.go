package groups

import (
	"net/http"
)

func GroupsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		handleGet(w, r)
		return
	}

}
