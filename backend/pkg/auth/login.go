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
	if !middleware.IsUserBanned(w, userId) {
		return
	}
	token := sessions.GenerateToken(32)
	expiry := time.Now().UTC().Add(global.TimeToExpire * time.Hour)

	sessions.SetCookie(w, token, expiry)

	err = queries.SetSession(userId, token, middleware.FormatDateTime(expiry), r.UserAgent())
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
