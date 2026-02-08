package blocks

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to block some one
//
//	{
//		"userId":1
//	}
//
// blocking some one will remove him from the followers and followings lists.
//
// blocks have the following side effects:
// couldn't see each others posts,
// couldn't see each others comments,
// couldn't message each other directly,
// couldn't see each others profiles,
// couldn't follow each other.
//
// info: blocks are not effective under groups, in any way.
func handlePost(w http.ResponseWriter, r *http.Request) {
	var request struct {
		ID int `json:"userId"`
	}
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	if request.ID == 0 {
		responses.InvalidRequest(w, path)
		return
	}
	session, _ := middleware.AuthMW(r)
	tx, err := global.DB.Begin()
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}

	if err := queries.SetBlocking(tx, session.UserID, request.ID); err != nil {
		tx.Rollback()
		responses.DBError(w, err, path)
		return
	}

	if err := queries.DeleteFollowingTx(tx, session.UserID, request.ID); err != nil {
		tx.Rollback()
		responses.DBError(w, err, path)
		return
	}
	if err := queries.DeleteFollowingTx(tx, request.ID, session.UserID); err != nil {
		tx.Rollback()
		responses.DBError(w, err, path)
		return
	}

	err = tx.Commit()
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}

	responses.SuccussCreated(w, path)
}
