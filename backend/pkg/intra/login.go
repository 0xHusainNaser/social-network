package intra

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"social-network/pkg/sessions"
	"social-network/pkg/wssec"
	"strings"
	"time"
)

const (
	LoginAPI = "https://learn.reboot01.com/api/auth/signin"
	API      = "https://learn.reboot01.com/api/graphql-engine/v1/graphql"
	path     = "Intra"
)

//	{
//		"username":"user",
//		"password":"pass"
//	}
func IntraLoginHandler(w http.ResponseWriter, r *http.Request) {
	var request global.IntraRequest
	if err := auth.JsonRequest(w, r, path, &request); err != nil {
		return
	}
	request.Username = strings.TrimSpace(request.Username)
	token := base64.StdEncoding.EncodeToString([]byte(request.Username + ":" + request.Password))
	req, err := http.NewRequest(http.MethodPost, LoginAPI, nil)
	if err != nil {
		responses.InternalError(w, err, path+"H")
		return
	}
	req.Header.Add("Authorization", "Basic "+token)
	client := &http.Client{}

	res, err := client.Do(req)
	if err != nil {
		responses.InternalError(w, err, path+"G")
		return
	}
	defer res.Body.Close()

	var jwtResp string

	err = json.NewDecoder(res.Body).Decode(&jwtResp)
	if err != nil {
		responses.InternalError(w, err, path+"X")
		return
	}

	queryString := `
		query {
			user {
				attrs
			}
		}
	`

	payload := map[string]string{
		"query": queryString,
	}

	jsonBody, err := json.Marshal(payload)
	if err != nil {
		panic(err)
	}

	req, err = http.NewRequest(http.MethodPost, API, bytes.NewBuffer(jsonBody))
	req.Header.Add("Content-Type", "application/json")
	req.Header.Add("Authorization", "Bearer "+jwtResp)
	client = &http.Client{}
	res, err = client.Do(req)
	if err != nil {
		responses.InternalError(w, err, path+"G")
		return
	}
	defer res.Body.Close()

	var result global.IntraResponse
	err = json.NewDecoder(res.Body).Decode(&result)
	if err != nil {
		responses.InternalError(w, err, path+"X")
		return
	}
	// log.Printf(":%#v\n", result)

	if len(result.Data.User) != 1 {
		responses.InvalidRequest(w, path)
		return
	}
	userId := queries.CheckUserByEmail(result.Data.User[0].Attrs.Email)
	if userId != 0 {
		token := sessions.GenerateToken(32)
		expiry := time.Now().UTC().Add(global.TimeToExpire * time.Hour)
		sessions.SetCookie(w, token, expiry)
		err = queries.SetSession(userId, token, middleware.FormatDateTime(expiry), r.UserAgent())
		if err != nil {
			responses.DBError(w, err, path)
			return
		}
		if channel, exists := wssec.Connections[userId]; exists {
			select {
			case channel.Chan <- wssec.Notification{Category: wssec.ControlCat, Action: wssec.CloseAction}:
			default:
			}
		}
		responses.SuccussOK(w, path)
		return
	}
	var register global.RegisterRequest
	global.Mu.Lock()
	global.PendingUsers[jwtResp] = global.PendingUser{
		Email:       result.Data.User[0].Attrs.Email,
		FirstName:   result.Data.User[0].Attrs.Firstname,
		LastName:    result.Data.User[0].Attrs.Lastname,
		Gender:      strings.ToLower(result.Data.User[0].Attrs.Gender),
		DateOfBirth: result.Data.User[0].Attrs.DateOfBirth,
	}
	global.Mu.Unlock()
	http.SetCookie(w, &http.Cookie{
		Name:  "jwt",
		Value: jwtResp,
		Path:  "/",
		// HttpOnly: true,
		Secure: false,
	})

	register.Email = result.Data.User[0].Attrs.Email
	register.FirstName = result.Data.User[0].Attrs.Firstname
	register.LastName = result.Data.User[0].Attrs.Lastname
	register.Gender = result.Data.User[0].Attrs.Gender
	register.DateOfBirth = result.Data.User[0].Attrs.DateOfBirth

	responses.SuccussFetch(w, register, path)
}
