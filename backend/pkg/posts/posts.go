package posts

import (
	"encoding/json"
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
)

func PostsHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		auth.JsonResponse(w, "Posts", "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}

	posts, err := queries.GetAllPublicPosts()
	if err != nil {
		log.Println("Get Public Posts error:", err)
		auth.JsonResponse(w, "Posts", "Cannot Get Public Posts", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusOK)
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(posts)
}
