package posts

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
)

func CreateComment(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		auth.JsonResponse(w, "CreateComment", "Method Not Allowed", http.StatusBadRequest)
		return
	}
	var req global.CreateCommentRequest
	if err := auth.JsonRequest(w, r, "CreateComment", &req); err != nil {
		return
	}
	w = middleware.HeadersMW(w)
	session, err := middleware.AuthMW(r)
	if err != nil {
		auth.JsonResponse(w, "CreateComment", err.Error(), http.StatusUnauthorized)
		return
	}
	if err = queries.InsertNewComment(session.UserID, req.PostID, req.Content, req.Image); err != nil {
		log.Println("CreateComment Error: ", err)
		auth.JsonResponse(w, "CreateComment", "Cannot Insrt a Comment", http.StatusInternalServerError)
		return
	}
	auth.JsonResponse(w, "CreateComment", "Comment Created Successfully", http.StatusOK)
}
