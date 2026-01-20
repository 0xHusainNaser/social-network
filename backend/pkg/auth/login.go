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
		// http.Error(w, "Method not allowed", http.StatusBadRequest)
		// JsonResponse(w, "error", "Method not allowed", "login", http.StatusBadRequest)
		return
	}

	var req global.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		// http.Error(w, "Invalid JSON", http.StatusBadRequest)

		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{
			"error": err.Error(),
		})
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

	log.Printf("loginReq:%#v\n", req)
	userId, err := queries.CheckCredintial(req.Username, req.Password)
	if err != nil {
		log.Println("error login:", err)
		return
	}
	log.Println("userId:", userId)

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{
		"username": req.Username,
		"password": req.Password,
	})

	// log.Println("user: ", req.Username)
	// log.Println("password: ", req.Password)
}
