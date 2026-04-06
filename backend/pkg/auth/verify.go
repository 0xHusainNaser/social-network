package auth

import (
	"fmt"
	"log"
	"math/rand"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strings"
	"time"
)

/*
	{
		"email":"",
		"token":""
	}
*/
func VerifyHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		responses.InvalidMethod(w, global.Verify)
		return
	}

	var req global.VerifyRequest
	if err := JsonRequest(w, r, global.Verify, &req); err != nil {
		return
	}

	global.Mu.Lock()
	pending, exists := global.PendingUsers[strings.ToLower(req.Email)]
	global.Mu.Unlock()

	if !exists {
		JsonResponse(w, global.Verify, "No pending verification", http.StatusBadRequest)
		return
	}

	if time.Now().After(pending.Expires) {
		JsonResponse(w, global.Verify, "Verification code expired", http.StatusBadRequest)
		return
	}

	if pending.Token != req.Token {
		JsonResponse(w, global.Verify, "Invalid verification code", http.StatusBadRequest)
		return
	}
	if err := queries.InsertNewUser(pending.Username, pending.FirstName, pending.LastName, pending.DateOfBirth, pending.Gender, pending.Email, pending.Password, pending.Nickname, pending.Bio, pending.Privacy); err != nil {
		responses.DBError(w, err, global.Verify)
		return
	}

	if len(pending.Avatar.Name) > 0 {
		if err := queries.AddProfileAvatar(pending.Username, pending.Avatar.Name); err != nil {
			responses.DBError(w, err, global.Verify)
		}
	}

	global.Mu.Lock()
	delete(global.PendingUsers, req.Email)
	global.Mu.Unlock()
	if pending.Avatar.Name != "" {
		if err = images.SaveImageToDisk(pending.Avatar); err != nil {
			responses.InternalError(w, err, global.Verify)
			return
		}
	}
	responses.SuccussCreated(w, global.Verify)
}

/*
	{
		"email":"",
	}
*/
func ResendCodeHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		responses.InvalidMethod(w, global.Resend)
		return
	}

	var req global.ResendCodeRequest
	if err := JsonRequest(w, r, global.Resend, &req); err != nil {
		return
	}

	global.Mu.Lock()
	pending, exists := global.PendingUsers[req.Email]
	global.Mu.Unlock()

	if !exists {
		JsonResponse(w, global.Resend, "Email not found. Please register again.", http.StatusBadRequest)
		return
	}

	if time.Until(pending.Expires) > time.Second*60 {
		log.Println(time.Until(pending.Expires), time.Second*60)
		JsonResponse(w, global.Resend, "Wait 30 seconds to resend", http.StatusForbidden)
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
		responses.InternalError(w, err, global.Resend)
		return
	}

	responses.SuccussOK(w, global.Resend)
}
