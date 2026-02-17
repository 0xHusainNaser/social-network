package users

import (
	"log"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to delete an optional field in your profile
//
//	{
//		"nickName":true,
//		"bio":true,
//		"avatar":true
//	}
func handleDelete(w http.ResponseWriter, r *http.Request) {
	var request struct {
		Nickname bool `json:"nickName"`
		Bio      bool `json:"bio"`
		Avatar   bool `json:"avatar"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		log.Printf("error %s:{ PD } - %v", path, err)
		return
	}

	session, _ := middleware.AuthMW(r)

	tx, err := global.DB.Begin()
	if err != nil {
		log.Printf("error %s:{ PD0 } - %v", path, err)
		responses.InternalError(w, err, path)
		return
	}

	if request.Nickname {
		err := queries.DeleteNickname(tx, session.UserID)
		if err != nil {
			log.Printf("error %s:{ PD1 } - %v", path, err)
			tx.Rollback()
			responses.DBError(w, err, path)
			return
		}

	}

	if request.Bio {
		err := queries.DeleteBio(tx, session.UserID)
		if err != nil {
			log.Printf("error %s:{ PD2 } - %v", path, err)
			tx.Rollback()
			responses.DBError(w, err, path)
			return
		}
	}

	if request.Avatar {
		err := queries.DeleteAvatar(tx, session.UserID)
		if err != nil {
			log.Printf("error %s:{ PD3 } - %v", path, err)
			tx.Rollback()
			responses.DBError(w, err, path)
			return
		}
	}

	err = tx.Commit()
	if err != nil {
		log.Printf("error %s:{ PD4 } - %v", path, err)
		responses.InternalError(w, err, path)
		return
	}

	responses.SuccussOK(w, path)
}
