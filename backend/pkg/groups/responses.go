package groups

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"social-network/pkg/global"
)

func invalidRequest(w http.ResponseWriter) {
	http.Error(w, "Invalid Request", http.StatusBadRequest)
}

func dbError(w http.ResponseWriter, err error) {
	w.Header().Set("Content-Type", "application/json")
	code := http.StatusInternalServerError
	message := "Couldn't Reach the DB"
	if err == sql.ErrNoRows {
		code = http.StatusNotFound
		message = "Couldn't Find The Resource"
	}
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(map[string]string{
		"Groups": message,
	})
}

func succussFetch(w http.ResponseWriter, groups []global.Group) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string][]global.Group{
		"Groups": groups,
	})
}

func succussCreated(w http.ResponseWriter) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{
		"Groups": "Created Successfully",
	})
}