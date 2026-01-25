package posts

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
)

func AddLike(w http.ResponseWriter, r *http.Request) {
	var req global.LikeRequest
	if err := auth.JsonRequest(w, r, "Like", &req); err != nil {
		return
	}
	if err := queries.AddLike(global.PostRecation, 3, 1); err != nil {
		log.Println("Like Error: ", err)
		auth.JsonResponse(w, "Like", "Error Like", http.StatusInternalServerError)
		return
	}
	auth.JsonResponse(w, "Like", "Like Added Succses", http.StatusOK)
}
