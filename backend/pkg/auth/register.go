package auth

import (
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"strings"
	"time"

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

	rand.New(rand.NewSource(time.Now().UnixNano()))
	token := fmt.Sprintf("%04d", rand.Intn(10000))
	expiry := time.Now().Add(90 * time.Second)
	modifyUsername := strings.ToLower(req.Username)
	modifyEmail := strings.ToLower(req.Email)

	global.Mu.Lock()
	pendingImage, hasImage := global.PendingImages[modifyUsername]
	if hasImage {
		delete(global.PendingImages, modifyUsername)
	}
	global.PendingUsers[modifyEmail] = global.PendingUser{
		Username:    modifyUsername,
		FirstName:   req.FirstName,
		LastName:    req.LastName,
		DateOfBirth: req.DateOfBirth,
		Gender:      req.Gender,
		Email:       modifyEmail,
		Password:    req.Password,
		Nickname:    req.Nickname,
		Image:       pendingImage,
		Token:       token,
		Expires:     expiry,
	}

	global.Mu.Unlock()
	if err := SendVerificationEmail(req.Email, token); err != nil {
		// JsonResponse(w, "error", err.Error(), "resend", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"Register": "Token sent successfully",
	})
}
