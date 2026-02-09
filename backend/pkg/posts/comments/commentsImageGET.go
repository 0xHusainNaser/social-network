package comments

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get the image of a comment
//
//	{
//		"commentId":1
//	}
func HandlerCommentImages(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID int `json:"commentId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		log.Printf("error %s:{ MDS } - %v", path, err)
		return
	}

	if request.ID == 0 {
		log.Printf("error %s:{ MDS1 }", path)
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)
	if CommentPrivacyValidator(w, request.ID, session.UserID) != nil {
		log.Printf("error %s:{ MDS2 }", path)
		return
	}

	comment, err := queries.GetComment(request.ID)
	if err != nil {
		log.Printf("error %s:{ MDS3 } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}

	http.ServeFile(w, r, "uploads/"+comment.Image)
}
