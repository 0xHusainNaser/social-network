package responses

import (
	"database/sql"
	"encoding/json"
	"net/http"
)

func InvalidRequest(w http.ResponseWriter, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusBadRequest)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Invalid Request Input",
	})
}

func InvalidMethod(w http.ResponseWriter, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusMethodNotAllowed)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Method Not Allowed",
	})
}

func InternalError(w http.ResponseWriter, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusInternalServerError)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Internal Server Error",
	})
}

func DBError(w http.ResponseWriter, err error, path string) {
	w.Header().Set("Content-Type", "application/json")
	code := http.StatusInternalServerError
	message := "Couldn't Reach the DB"
	if err == sql.ErrNoRows {
		code = http.StatusNotFound
		message = "Couldn't Find The Resource"
	}
	w.WriteHeader(code)
	json.NewEncoder(w).Encode(map[string]string{
		path: message,
	})
}

func SuccussFetch(w http.ResponseWriter, result any, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]any{
		path: result,
	})
}

func SuccussCreated(w http.ResponseWriter, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Created Successfully",
	})
}

func SuccussOK(w http.ResponseWriter, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Operation Completed Successfully",
	})
}

func Forbidden(w http.ResponseWriter, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusForbidden)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Forbidden Operation",
	})
}
