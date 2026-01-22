package auth

import (
	"encoding/json"
	"net/http"
)

func JsonResponse(w http.ResponseWriter, path string, message string, code int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(map[string]string{
		path: message,
	})
}
