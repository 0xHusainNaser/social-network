package comments

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"strconv"
)

//! Must be form not json

/*
	"postId":1,
	"body": "body",
	"image": {image}
*/

func handlePost(w http.ResponseWriter, r *http.Request) {
	var comment global.CreateComment
	pId := r.FormValue("postId")
	postId, err := strconv.Atoi(pId)
	if err != nil {
		log.Println("1")
		responses.InvalidRequest(w, path)
		return
	}
	body := r.FormValue("body")
	file, fh, err := r.FormFile("image")
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			log.Println("2")
			responses.InvalidRequest(w, path)
			return
		}
		comment.Image = image
		defer file.Close()
	} else if err != http.ErrMissingFile {
		responses.InvalidRequest(w, path)
		log.Println("3")
		defer file.Close()
		return
	}

	w = middleware.HeadersMW(w)
	session, err := middleware.AuthMW(r)
	if err != nil {
		auth.JsonResponse(w, path, err.Error(), http.StatusUnauthorized)
		return
	}
	if _, err = queries.GetPost(postId); err != nil {
		responses.InvalidRequest(w, path)
		log.Println("4: ", err)
		return
	}

	if err = queries.InsertNewComment(session.UserID, postId, body, comment.Image.Name); err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussCreated(w, path)
}
