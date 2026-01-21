package auth

import (
	"encoding/json"
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"time"
)

func VerifyHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		log.Println("error1")
		// JsonResponse(w, "error", "Method not allowed", "verify", http.StatusMethodNotAllowed)
		return
	}

	var req global.VerifyRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		// JsonResponse(w, "error", "Invalid JSON", "verify", http.StatusBadRequest)
		log.Println("error2:", err)
		return
	}

	global.Mu.Lock()
	pending, exists := global.PendingUsers[req.Email]
	global.Mu.Unlock()
	// log.Printf("penVer:%#v:",global.PendingUsers)

	if !exists {
		log.Println("1:", pending)
		log.Println("2:", exists)
		log.Println("3:", req.Email)
		log.Println("error3")
		// JsonResponse(w, "error", "No pending verification", "verify", http.StatusBadRequest)
		return
	}

	if time.Now().After(pending.Expires) {
		log.Println("error4")
		// JsonResponse(w, "error", "Verification code expired", "verify", http.StatusBadRequest)
		return
	}

	if pending.Token != req.Token {
		log.Println("error5")
		// JsonResponse(w, "error", "Invalid verification code", "verify", http.StatusBadRequest)
		return
	}
	log.Println("nickname:", pending.Nickname)
	if err := queries.InsertNewUser(pending.Username, pending.FirstName, pending.LastName, pending.DateOfBirth, pending.Gender, pending.Email, pending.Password, pending.Nickname); err != nil {
		log.Println("Register Error:", err)
		// log.Println("error6")
		return
	}

	if len(pending.Image.Image) > 0 {
		avatarPath, err := SaveImageToDisk(pending.Image)
		if err != nil {
			log.Println("Profile avatar save error:", err)
		} else {
			if err := queries.AddProfileAvatar(pending.Username, avatarPath); err != nil {
				log.Println("Profile avatar db error:", err)
			}
		}
		log.Printf("image saved:", avatarPath)
	}

	global.Mu.Lock()
	delete(global.PendingUsers, req.Email)
	global.Mu.Unlock()

	// JsonResponse(w, "ok", "Email verified and account created", "verify", http.StatusOK)
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"Verify": "Email verified and account created",
	})
}

func ResendCodeHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		// JsonResponse(w, "error", "Method not allowed", "resend", http.StatusMethodNotAllowed)
		return
	}

	var req global.ResendCodeRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		// JsonResponse(w, "error", "Invalid request", "resend", http.StatusBadRequest)
		return
	}

	global.Mu.Lock()
	pending, exists := global.PendingUsers[req.Email]
	global.Mu.Unlock()

	if !exists {
		// JsonResponse(w, "error", "Email not found. Please register again.", "resend", http.StatusBadRequest)
		return
	}

	rand.New(rand.NewSource(time.Now().UnixNano()))

	token := fmt.Sprintf("%04d", rand.Intn(10000))
	expiry := time.Now().Add(90 * time.Second)

	pending.Token = token
	pending.Expires = expiry

	global.Mu.Lock()
	global.PendingUsers[req.Email] = pending
	global.Mu.Unlock()

	if err := SendVerificationEmail(req.Email, token); err != nil {
		// JsonResponse(w, "error", err.Error(), "resend", http.StatusInternalServerError)
		return
	}

	// JsonResponse(w, "ok", "New verification code sent", "resend", http.StatusOK)
}
