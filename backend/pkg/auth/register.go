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
	"social-network/pkg/middleware"
)

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		JsonResponse(w, "Register", "Method not allowed", http.StatusBadRequest)
		return
	}
	var req global.RegisterRequest
	if err := JsonRequest(w, r, "Register", &req); err != nil {
		return
	}
	log.Printf("registerReq:%#v\n", req)

	if errorPosition, valid := IsValid(req.Username, req.FirstName, req.LastName, req.DateOfBirth, req.Gender, req.Email, req.Password, req.Nickname, req.Bio); !valid {
		log.Println("error:", errorPosition, ", ", valid)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string][]string{
			"error": []string{errorPosition},
		})
		// JsonResponse(w, "error", errorPosition, http.StatusBadRequest)
		return
	}

	exists, message, err := queries.CheckUserExists(req.Username, req.Email)
	if err != nil {
		log.Println("Database error:", err)
		JsonResponse(w, "Register", "Database error", http.StatusInternalServerError)
		return
	}

	if exists {
		log.Println("backend register:", message)
		JsonResponse(w, "Register", message, http.StatusBadRequest)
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
		Bio:         req.Bio,
		Privacy:     req.Privacy,
		Token:       token,
		Expires:     expiry,
	}

	global.Mu.Unlock()
	if err := SendVerificationEmail(req.Email, token); err != nil {
		// JsonResponse(w, "error", err.Error(), "resend", http.StatusInternalServerError)
		return
	}

	JsonResponse(w, "Register", "Token sent successfully", http.StatusOK)
}
