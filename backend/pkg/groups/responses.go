package groups

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"social-network/pkg/global"
)

func invalidRequest(w http.ResponseWriter) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusBadRequest)
	json.NewEncoder(w).Encode(map[string]string{
		"Groups": "Invalid Request Input",
	})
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

func succussOK(w http.ResponseWriter) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"Groups": "Operation Completed Successfully",
	})
}

func forbidden(w http.ResponseWriter) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusForbidden)
	json.NewEncoder(w).Encode(map[string]string{
		"Groups": "Forbidden Operation",
	})
}
