package blocks

import (
	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

// to get all that u blocked and who blocked you
func handleGet(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	blockings, err := queries.GetBlockings(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	blockers, err := queries.GetBlockers(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	responses.SuccussFetch(w, global.BlocksPacket{
		Blocking: blockings,
		Blockers: blockers,
	}, path)
}
