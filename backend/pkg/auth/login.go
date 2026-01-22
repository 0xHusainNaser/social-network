package auth

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
)

func LoginHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		JsonResponse(w, "Login", "Method not allowed", http.StatusBadRequest)
		return
	}

	var req global.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		JsonResponse(w, "Login", "Invalid JSON", http.StatusInternalServerError)
		return
	}

	// userId, err := query.CheckUser(req.Username, req.Password)
	// if err != nil {
	// JsonResponse(w, "error", err.Error(), "login", http.StatusBadRequest)
	// return
	// }

	// token := GenerateToken(32)
	// expiry := time.Now().Add(2 * time.Hour)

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

	// SetCookie(w, token, expiry)
	// log.Println("Username:", global.Req.Username)
	// log.Println("Password:", global.Req.Password)

	// JsonResponse(w, "ok", "User login successfully", "login", http.StatusOK)

	// log.Printf("loginReq:%#v\n", req)
	userId, err := queries.CheckCredintial(req.Username, req.Password)
	if err != nil {
		JsonResponse(w, "Login", "Invalid credentials", http.StatusBadRequest)
		return
	}
	log.Println("userId:", userId)

	JsonResponse(w, "Login", "User Login Sucssefully", http.StatusOK)

}
