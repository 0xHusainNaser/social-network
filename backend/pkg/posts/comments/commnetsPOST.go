package comments

import (
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	groupchats "social-network/pkg/groups/groupChats"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/posts/post"
	"social-network/pkg/responses"
	"strconv"
)

//! Must be form not json
// to create a comment on a post.
/*	must be able to see the post in the first place
	"postId":1,
	"body": "body",
	"image": {image}
*/
func handlePost(w http.ResponseWriter, r *http.Request) {
	var comment global.CreateComment
	postId, err := strconv.Atoi(r.FormValue("postId"))
	if err != nil {
		log.Printf("error %s:{ WAM } - %v", path, err)
		responses.InvalidRequest(w, path)
		return
	}

	body := r.FormValue("body")
	if !groupchats.IsValidBody(body) {
		log.Printf("error %s:{ WDD }", path)
		responses.InvalidRequest(w, path)
		return
	}

	session, _ := middleware.AuthMW(r)

	if err := post.PostPrivacyValidator(w, postId, session.UserID); err != nil {
		return
	}

	file, fh, err := r.FormFile("image")
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			log.Printf("error %s:{ 2 } - %v", path, err)
			responses.InvalidRequest(w, path)
			return
		}
		comment.Image = image
		defer file.Close()
	} else if err != http.ErrMissingFile {
		responses.InvalidRequest(w, path)
		log.Printf("error %s:{ 1 } - %v", path, err)
		defer file.Close()
		return
	}

	res, err := queries.InsertNewComment(session.UserID, postId, body, comment.Image.Name)
	if err != nil {
		log.Printf("error %s:{ QIN } - %v", path, err)
		responses.DBError(w, err, path)
		return
	}
	id, err := res.LastInsertId()
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussFetch(w, id, path)
}
