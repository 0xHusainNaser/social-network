package posts

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		auth.JsonResponse(w, "CreatePost", "Method not allowed", http.StatusBadRequest)
		return
	}
	var req global.CreatePostRequest
	if err := auth.JsonRequest(w, r, "CreatePost", &req); err != nil {
		return
	}
	log.Printf("CreatePost req:%#v", req)
	if position, isValid := auth.IsValidPost(req.Title, req.Content, req.Categories); !isValid {
		auth.JsonResponse(w, "CreatePost", position, http.StatusBadRequest)
		return
	}
	cookie, err := r.Cookie("session")
	if err != nil {
		auth.JsonResponse(w, "CreatePost", "Cannot Get User Cookie", http.StatusUnauthorized)
		return
	}
	session, err := queries.GetSessionByToken(cookie.Value)
	if err != nil {
		if err.Error() == "Expired Session Deleted" {
			auth.JsonResponse(w, "CreatePost", "Expired Session Token", http.StatusUnauthorized)
		}
		auth.JsonResponse(w, "CreatePost", "Cannot Get Token Information", http.StatusUnauthorized)
		return
	}
	if err, what, inserted := queries.InsertPost(session.UserID, 0, req.Title, req.Content, "", req.Privacy); !inserted {
		log.Println("CreatePost error:", err)
		auth.JsonResponse(w, "CreatePost", "error "+what, http.StatusBadRequest)
		return
	}

	auth.JsonResponse(w, "CreatePost", "Post Created Successfully", http.StatusOK)
}
