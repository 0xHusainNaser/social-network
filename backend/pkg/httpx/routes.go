package httpx

import (
	"net/http"
	"social-network/pkg/auth"
)

func Routes() {
	http.HandleFunc("/api/login", auth.LoginHandler)
	http.HandleFunc("/api/register", auth.RegisterHandler)
	http.HandleFunc("/api/verify", auth.VerifyHandler)
	http.HandleFunc("/api/image", auth.ImageHandler)
	http.HandleFunc("/api/resend", auth.ResendCodeHandler)
}
