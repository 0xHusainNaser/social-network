package responses

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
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

func InternalError(w http.ResponseWriter, err error, path string) {
	log.Println(path, "-", err)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusInternalServerError)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Internal Server Error",
	})
}

func DBError(w http.ResponseWriter, err error, path string) {
	log.Println(path, "-", err)
	w.Header().Set("Content-Type", "application/json")
	code := http.StatusInternalServerError
	message := "DB error has occurred"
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

// returns true if there is a block.
//
// as in if user1 had blocked user2 or the other way around.
func BlockCheck(w http.ResponseWriter, path string, user1, user2 int) bool {
	blockings, _ := queries.GetBlockings(user1)
	blockers, _ := queries.GetBlockers(user1)
	_, exists1 := blockings[user2]
	_, exists2 := blockers[user2]
	if exists1 || exists2 {
		Blocked(w, path)
		return true
	}
	return false
}

func Blocked(w http.ResponseWriter, path string) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusForbidden)
	json.NewEncoder(w).Encode(map[string]string{
		path: "Operation Blocked",
	})
}
