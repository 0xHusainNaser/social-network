package comments

import (
	"errors"
	"log"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
)

func checkForBlockedComments(comments []global.Comment, userID int) ([]global.Comment, error) {
	blockings, err1 := queries.GetBlockings(userID)
	blockers, err2 := queries.GetBlockers(userID)
	if err1 != nil || err2 != nil {
		log.Println("error - ", err1, "-", err2)
		return nil, errors.New(err1.Error() + " - " + err2.Error())
	}
	filteredComments := make([]global.Comment, 0)
	for _, comment := range comments {
		_, exists1 := blockings[comment.UserID]
		_, exists2 := blockers[comment.UserID]
		if !exists1 && !exists2 {
			filteredComments = append(filteredComments, comment)
		}
	}
	return filteredComments, nil
}
