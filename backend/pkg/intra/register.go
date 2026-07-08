package intra

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/responses"
	"strings"
)

/*
	{
		"username":"user"
	}
*/
func IntraRegisterHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		responses.InvalidMethod(w, path)
		return
	}

	var user global.User
	if err := auth.JsonRequest(w, r, path, &user); err != nil {
		return
	}
	// log.Println(user.Username)
	if !queries.UsernameExists(user.Username) {
		responses.InvalidRequest(w, path+"A")
		return
	}

	token, err := r.Cookie("jwt")
	if err != nil {
		responses.InvalidRequest(w, path+"B")
		return
	}
	http.SetCookie(w, &http.Cookie{
		Name:     "jwt",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
	})
	pendingUser, exist := global.PendingUsers[token.Value]
	if !exist {
		responses.Forbidden(w, path)
		return
	}

	if err := queries.InsertNewUser(strings.ToLower(user.Username), pendingUser.FirstName, pendingUser.LastName, pendingUser.DateOfBirth, pendingUser.Gender, pendingUser.Email, pendingUser.Password, pendingUser.Nickname, pendingUser.Bio, pendingUser.Privacy); err != nil {
		responses.DBError(w, err, path)
		return
	}

	global.Mu.Lock()
	delete(global.PendingUsers, token.Value)
	global.Mu.Unlock()
	responses.SuccussCreated(w, path)
}
