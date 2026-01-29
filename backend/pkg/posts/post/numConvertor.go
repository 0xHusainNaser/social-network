package post

import (
	"errors"
	"log"
	"net/http"
	"social-network/pkg/db/queries"
	groupmembers "social-network/pkg/groups/groupMembers"
	"social-network/pkg/responses"
	"strconv"
)

func privacyConvertor(privacy string) int {
	if privacy == "private" {
		return 1
	} else if privacy == "selected_users" {
		return 2
	}
	return 0
}

func groupConvertor(w http.ResponseWriter, groupIdRequest string, userId int) (int, error) {
	if groupIdRequest == "" {
		return 0, nil
	}
	groupId, err := strconv.Atoi(groupIdRequest)
	if err != nil {
		responses.InvalidRequest(w, path)
		return -1, err
	}
	members, err := queries.GetGroupMembers(groupId)
	if err != nil {
		log.Println(path, ": ", err)
		responses.DBError(w, err, path)
		return -1, err
	}
	if !groupmembers.IsMember(userId, members) {
		responses.Forbidden(w, path)
		return -1, errors.New("Not Member")
	}
	return groupId, nil
}
