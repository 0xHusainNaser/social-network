package auth

import (
	"encoding/json"
	"log"

	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
)

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		// http.Error(w, "Method not allowed", http.StatusBadRequest)
		// JsonResponse(w, "error", "Method not allowed", "login", http.StatusBadRequest)
		return
	}
	var req global.RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		// http.Error(w, "Invalid JSON", http.StatusBadRequest)

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{
			"Register": err.Error(),
		})
		return
	}
	log.Printf("regesterReq:%#v\n", req)

	if errorPosition, valid := IsValid(req.Username, req.FirstName, req.LastName, req.DateOfBirth, req.Gender, req.Email, req.Password, req.Nickname); !valid {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string][]string{
			"error": []string{errorPosition},
		})
		return
	}

	exists, message, err := queries.CheckUserExists(req.Username, req.Email)
	if err != nil {
		log.Println("Database error:", err)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{
			"Register": "Database error",
		})
		return
	}

	if exists {
		log.Println("backend register:", message)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{
			"Register": message,
		})
		return
	}

	if err := queries.InsertNewUser(req.Username, req.FirstName, req.LastName, req.DateOfBirth, req.Gender, req.Email, req.Password, req.Nickname); err != nil {
		log.Println("Register Error:", err)
		return
	}

	// "error";["username"]

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"Register": "Register Succsefully",
	})
}
