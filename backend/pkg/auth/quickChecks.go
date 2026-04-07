package auth

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to check if a username or email is available
//
//	{
//		"username":"name",
//		"email":"user@example.com"
//	}
//
// must provide one of the inputs(username or email).
//
// can provide both at the same time (username and email).
//
// output example:
//
//	{
//		"username": true,
//		"email": false
//	}
//
// it returns true if the input does NOT exists, and false if it does.
func QuickChecksHandler(w http.ResponseWriter, r *http.Request) {
	path := "Register"
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}

	if r.Method != http.MethodGet {
		responses.InvalidMethod(w, global.Register)
		return
	}

	var request struct {
		Username string `json:"username"`
		Email    string `json:"email"`
	}
	if err := JsonRequest(w, r, path, &request); err != nil {
		return
	}
	result := make(map[string]bool)

	if request.Username != "" {
		result["username"] = queries.UsernameExists(request.Username)
	}

	if request.Email != "" {
		result["email"]	= queries.EmailExists(request.Email)
	}

	responses.SuccussFetch(w, result, path)
}
