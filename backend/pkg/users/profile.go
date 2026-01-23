package users

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
)

func ProfileHandler(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie("session")
	if err != nil {
		auth.JsonResponse(w, "Profile", "Cannot Get User Cookie", http.StatusUnauthorized)
		return
	}

	session, err := queries.GetSessionByToken(cookie.Value)
	if err != nil {
		if err.Error() == "Expired Session Deleted" {
			auth.JsonResponse(w, "Profile", "Expired Session Token", http.StatusUnauthorized)
			// ! HANDLE EXPIRED SESSION
		}
		auth.JsonResponse(w, "Profile", "Cannot Get Token Information", http.StatusUnauthorized)
		return
	}

	profile, err := queries.GetUserProfile(session.UserID)
	if err != nil {
		auth.JsonResponse(w, "Profile", "Cannot Get User Information", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(profile)
}
