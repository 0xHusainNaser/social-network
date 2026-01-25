package users

import (
	"encoding/json"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
)

func ProfileHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		auth.JsonResponse(w, "image", "Method not allowed", http.StatusBadRequest)
		return
	}
	w = middleware.HeadersMW(w)
	session, err := middleware.AuthMW(r)
	if err != nil {
		auth.JsonResponse(w, "Profile", err.Error(), http.StatusUnauthorized)
		return
	}

	profile, err := queries.GetUserProfile(session.UserID)
	if err != nil {
		auth.JsonResponse(w, "Profile", "Cannot Get User Information", http.StatusInternalServerError)
		return
	}

	// okay


	// test



	/// nn plaease help


	

	// okay



	// this is conflict from okay


	
	// profile.Posts, err = queries.GetUserPosts(session.UserID)
	// if err != nil {
	// 	auth.JsonResponse(w, "Profile", "No Posts", http.StatusOK)
	// }

	w.WriteHeader(http.StatusOK)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(profile)
}
