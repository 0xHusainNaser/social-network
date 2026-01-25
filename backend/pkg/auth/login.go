package auth

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/sessions"
	"time"
)

func LoginHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		JsonResponse(w, "Login", "Method not allowed", http.StatusBadRequest)
		return
	}

	var req global.LoginRequest
	if err := JsonRequest(w, r, "Login", &req); err != nil {
		return
	}
	userId, err := queries.CheckCredential(req.Username, req.Password)
	if err != nil {
		JsonResponse(w, "Login", "Invalid credentials", http.StatusBadRequest)
		return
	}

	token := sessions.GenerateToken(32)
	expiry := time.Now().Add(14 * 24 * time.Hour) // ! should be no expire session (remove it after logout only)

	// err = query.AddSession(userId, token, expiry)

	// if err != nil {
	// JsonResponse(w, "error", "Session creation failed", "login", http.StatusInternalServerError)
	// return
	// }

	// err = query.UpdateStatus("online", userId)
	// if err != nil {
	// JsonResponse(w, "error", "Status update failed", "login", http.StatusInternalServerError)
	// return
	// }

	sessions.SetCookie(w, token, expiry)
	err = queries.SetSession(userId, token, expiry.Format("2006-01-02"))
	if err != nil {
		log.Println("LoginHandler()", "- userID:", userId, "- token:", token, "- ERROR:", err)
		JsonResponse(w, "Login", "Unable To Update DB", http.StatusInternalServerError)
		return
	}
	// log.Println("Username:", global.Req.Username)
	// log.Println("Password:", global.Req.Password)

	// JsonResponse(w, "ok", "User login successfully", "login", http.StatusOK)

	// log.Printf("loginReq:%#v\n", req)

	log.Println("userId:", userId)

	JsonResponse(w, "Login", "User Login Successfully", http.StatusOK)

}
