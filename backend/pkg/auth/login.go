package auth

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/sessions"
	"social-network/pkg/wssec"
	"time"
)

/*
	{
		"username":"",
		"password":""
	}
*/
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

	sessions.SetCookie(w, token, expiry)
	// err = queries.DeleteSessionByUser(userId)
	// if err != nil {
	// 	responses.DBError(w, err, "Login")
	// 	return
	// }
	err = queries.SetSession(userId, token, r.UserAgent())
	if err != nil {
		responses.DBError(w, err, "Login")
		return
	}
	if channel, exists := wssec.Connections[userId]; exists {
		select {
		case channel.Chan <- wssec.Notification{Category: wssec.ControlCat, Action: wssec.CloseAction}:
		default:
		}
	}

	log.Println("userId:", userId)

	JsonResponse(w, "Login", "User Login Successfully", http.StatusOK)

}
