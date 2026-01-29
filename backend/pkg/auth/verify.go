package auth

import (
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"strings"
	"time"
)

func VerifyHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		JsonResponse(w, "Verify", "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req global.VerifyRequest
	if err := JsonRequest(w, r, "Verify", &req); err != nil {
		return
	}

	global.Mu.Lock()
	pending, exists := global.PendingUsers[strings.ToLower(req.Email)]
	global.Mu.Unlock()
	log.Printf("penVer:%#v:",global.PendingUsers)

	if !exists {
		JsonResponse(w, "Verify", "No pending verification", http.StatusBadRequest)
		return
	}

	if time.Now().After(pending.Expires) {
		JsonResponse(w, "Verify", "Verification code expired", http.StatusBadRequest)
		return
	}

	if pending.Token != req.Token {
		JsonResponse(w, "Verify", "Invalid verification code", http.StatusBadRequest)
		return
	}
	log.Println("nickname:", pending.Nickname)
	if err := queries.InsertNewUser(pending.Username, pending.FirstName, pending.LastName, pending.DateOfBirth, pending.Gender, pending.Email, pending.Password, pending.Nickname, pending.Bio,pending.Privacy); err != nil {
		log.Println("Register Error:", err)
		return
	}

	if len(pending.Image.Image) > 0 {
		avatarPath, err := SaveImageToDisk(pending.Image)
		avatarPathModified := strings.Split(string(avatarPath), "/")[1]
		i := strings.LastIndex(avatarPathModified, ".")
		if i != -1 {
			avatarPathModified = avatarPathModified[:i]
		}
		if err != nil {
			log.Println("Profile avatar save error:", err)
		} else {
			if err := queries.AddProfileAvatar(pending.Username, avatarPathModified); err != nil {
				log.Println("Profile avatar db error:", err)
			}
		}
		log.Printf("image saved:", avatarPath)
	}

	global.Mu.Lock()
	delete(global.PendingUsers, req.Email)
	global.Mu.Unlock()

	JsonResponse(w, "Verify", "Email verified and account created", http.StatusOK)
}

func ResendCodeHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		JsonResponse(w, "Resend", "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req global.ResendCodeRequest
	if err := JsonRequest(w, r, "Resend", &req); err != nil {
		return
	}

	global.Mu.Lock()
	pending, exists := global.PendingUsers[req.Email]
	global.Mu.Unlock()

	if !exists {
		JsonResponse(w, "Resend", "Email not found. Please register again.", http.StatusBadRequest)
		return
	}

	if time.Until(pending.Expires) > time.Second*60 {
		log.Println(time.Until(pending.Expires), time.Second*60)
		JsonResponse(w, "Resend", "Wait 30 seconds to resend", http.StatusForbidden)
		return
	}

	rng := rand.New(rand.NewSource(time.Now().UnixNano()))

	token := fmt.Sprintf("%04d", rng.Intn(10000))
	expiry := time.Now().Add(90 * time.Second)

	pending.Token = token
	pending.Expires = expiry

	global.Mu.Lock()
	global.PendingUsers[req.Email] = pending
	global.Mu.Unlock()

	if err := SendVerificationEmail(req.Email, token); err != nil {
		JsonResponse(w, "Resend", err.Error(), http.StatusInternalServerError)
		return
	}

	JsonResponse(w, "Resend", "New verification code sent", http.StatusOK)
}
