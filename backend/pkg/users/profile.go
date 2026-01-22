package users

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
)

func ProfileHandler(w http.ResponseWriter, r *http.Request) {
	userId := 1 // here should get it from the session
	profile, err := queries.GetUserProfile(userId)
	if err != nil {
		auth.JsonResponse(w, "Profile", "Cannot Get User Information", http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusOK)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(profile)
}
