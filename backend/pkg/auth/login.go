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
		responses.InvalidMethod(w, global.Login)
		return
	}

	var req global.LoginRequest
	if err := JsonRequest(w, r, global.Login, &req); err != nil {
		return
	}
	userId, err := queries.CheckCredential(req.Username, req.Password)
	if err != nil {
		responses.InvalidRequest(w, global.Login)
		return
	}
	userEmail, err := queries.GetUserEmail(userId)
	if err != nil {
		responses.DBError(w, err, global.Login)
		return
	}
	isBanned, err := queries.IsBanned(userEmail)
	if err != nil {
		responses.DBError(w, err, global.Login)
		return
	}
	if isBanned {
		checkTimeOut, err := queries.GetBanExpiry(userEmail)
		if err != nil {
			responses.DBError(w, err, global.Login)
			return
		}

		if checkTimeOut == nil {
			responses.Forbidden(w, global.Login)
			return
		}
		now := time.Now().UTC().Truncate(time.Second).Add(3 * time.Hour)
		if now.Before(*checkTimeOut) {
			responses.Forbidden(w, global.Login)
			return
		}

		if err := queries.UnBanUser(userEmail); err != nil {
			responses.DBError(w, err, global.Login)
			return
		}
	}
	token := sessions.GenerateToken(32)
	expiry := time.Now().Add(14 * 24 * time.Hour) // ! should be no expire session (remove it after logout only)

	sessions.SetCookie(w, token, expiry)

	err = queries.SetSession(userId, token, r.UserAgent())
	if err != nil {
		responses.DBError(w, err, global.Login)
		return
	}
	if channel, exists := wssec.Connections[userId]; exists {
		select {
		case channel.Chan <- wssec.Notification{Category: wssec.ControlCat, Action: wssec.CloseAction}:
		default:
		}
	}

	log.Println("userId:", userId)

	responses.SuccussOK(w, global.Login)

}
