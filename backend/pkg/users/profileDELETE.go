package users

import (
	"net/http"
	"os"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

const (
	nickname = "nickname"
	bio      = "bio"
	avatar   = "avatar"
)

/*
!that's used only to remove specific information for the user himself

	{
		"userId":1,
		"type":[nickname","bio","avatar"] //!must be one of them filled
	}
*/
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID   int      `json:"userId"`
		Type []string `json:"type"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	session, _ := middleware.AuthMW(r)
	if request.ID != session.UserID {
		responses.InvalidRequest(w, path)
		return
	}
	if len(request.Type) == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	if !generateQueries(w, request.ID, request.Type) {
		return
	}
	responses.SuccussOK(w, path)
}

// ahen al user (lazm ay she u76h ukon 97 w mwgod) n8dr nshelha
func generateQueries(w http.ResponseWriter, userId int, targets []string) bool {
	for _, target := range targets {
		switch target {
		case nickname:
			if !queries.NicknameExist(userId) {
				responses.InvalidRequest(w, path)
				return false
			}
		case bio:
			if !queries.BioExist(userId) {
				responses.InvalidRequest(w, path)
				return false
			}
		case avatar:
			if !queries.AvatarExist(userId) {
				responses.InvalidRequest(w, path)
				return false
			}
		default:
			responses.InvalidRequest(w, path)
			return false
		}
	}

	for _, target := range targets {
		switch target {
		case nickname:
			if err := queries.DeleteNickname(userId); err != nil {
				responses.DBError(w, err, path)
				return false
			}
		case bio:
			if err := queries.DeleteBio(userId); err != nil {
				responses.DBError(w, err, path)
				return false
			}
		case avatar:
			oldImage, err := queries.DeleteAvatar(userId)
			if err != nil {
				responses.DBError(w, err, path)
				return false
			}
			if oldImage != "" {
				err = os.Remove("uploads/" + oldImage)
				if err != nil {
					responses.InternalError(w, err, path)
					return false
				}
			}
		}
	}
	return true
}
