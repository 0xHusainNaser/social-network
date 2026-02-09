package post

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get the image of a post
//
//	must be able to get the post in the first place.
//	{
//		"postId":1
//	}
func HandlerPostsImages(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	var request struct {
		ID int `json:"postId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		log.Printf("error %s:{ BLK } - %v", path, err)
		return
	}

	if request.ID == 0 {
		log.Printf("error %s:{ BLK1 }", path)
		responses.InvalidRequest(w, path)
		return
	}

	if PostPrivacyValidator(w, request.ID, session.UserID) != nil {
		log.Printf("error %s:{ BLK2 }", path)
		return
	}

	post, err := queries.GetPost(request.ID)
	if err != nil {
		log.Printf("error %s:{ BLK3 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}

	http.ServeFile(w, r, "uploads/"+post.Image)
}
