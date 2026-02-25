package auth

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"math/rand"
	"mime/multipart"
	"slices"
	"strings"
	"time"

	"net/http"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"

	"github.com/gofrs/uuid/v5"
)

const path = "Register"

/*
!must be form

	{
		username:"",
		firstname:"",
		lastname:"",
		dateOfBirth:"",
		gender:"",
		email:"",
		password:"",
		nickname:"",
		bio:"",
		avatar:"",
		privacy:""
	}
*/
func RegisterHandler(w http.ResponseWriter, r *http.Request) {
	err := middleware.IPThrottleMW(r)
	if err != nil {
		http.Error(w, err.Error(), http.StatusTooManyRequests)
	}
	if r.Method != http.MethodPost {
		responses.InvalidMethod(w, global.Register)
		return
	}
	var request global.RegisterRequest
	request.Username = r.FormValue("username")
	request.FirstName = r.FormValue("firstname")
	request.LastName = r.FormValue("lastname")
	request.DateOfBirth = r.FormValue("dateOfBirth")
	request.Gender = r.FormValue("gender")
	request.Email = r.FormValue("email")
	request.Password = r.FormValue("password")
	request.Nickname = r.FormValue("nickname")
	request.Bio = r.FormValue("bio")
	request.Privacy = r.FormValue("privacy")

	// bannedEmails, err := queries.GetBannedUsers()
	// if err != nil {
	// 	responses.DBError(w, err, path)
	// 	return
	// }
	// if slices.Contains(bannedEmails, request.Email) {
	// 	responses.InvalidRequest(w, path)
	// 	return
	// }

	if errorPosition, valid := IsValid(request.Username, request.FirstName, request.LastName, request.DateOfBirth, request.Gender, request.Email, request.Password, request.Nickname, request.Bio); !valid {
		log.Println("error:", errorPosition, ", ", valid)
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string][]string{
			"error": {errorPosition},
		})
		return
	}

	exists, _, err := queries.CheckUserExists(request.Username, request.Email)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}

	if exists {
		responses.InvalidRequest(w, global.Register)
		return
	}

	rand.New(rand.NewSource(time.Now().UnixNano()))
	token := fmt.Sprintf("%04d", rand.Intn(10000))
	expiry := time.Now().Add(90 * time.Second)
	modifyUsername := strings.ToLower(request.Username)
	modifyEmail := strings.ToLower(request.Email)

	file, fh, err := r.FormFile("avatar")
	if err == nil {
		image, err := handleImage(file, fh)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		request.Avatar = image
		defer file.Close()
	} else if err != http.ErrMissingFile {
		responses.InvalidRequest(w, path)
		defer file.Close()
		return
	}

	global.Mu.Lock()

	global.PendingUsers[modifyEmail] = global.PendingUser{
		Username:    modifyUsername,
		FirstName:   request.FirstName,
		LastName:    request.LastName,
		DateOfBirth: request.DateOfBirth,
		Gender:      request.Gender,
		Email:       modifyEmail,
		Password:    request.Password,
		Nickname:    request.Nickname,
		Avatar:      request.Avatar,
		Bio:         request.Bio,
		Privacy:     request.Privacy,
		Token:       token,
		Expires:     expiry,
	}

	global.Mu.Unlock()
	if err := SendVerificationEmail(request.Email, token); err != nil {
		return
	}
	responses.SuccussOK(w, global.Register)
}

func handleImage(file multipart.File, header *multipart.FileHeader) (global.Image, error) {
	if header.Size > global.MaxFileSize {
		return global.Image{}, errors.New("Invalid Image Size")
	}

	b, err := io.ReadAll(file)
	if err != nil {
		return global.Image{}, errors.New("Failed To Read Image")
	}
	u, err := uuid.NewV4()
	if err != nil {
		return global.Image{}, err
	}

	detected := http.DetectContentType(b)
	parts := strings.Split(detected, "/")
	detected = parts[len(parts)-1]
	if !slices.Contains([]string{"jpeg", "gif", "png"}, detected) {
		return global.Image{}, errors.New("Invalid File Type")
	}

	uuidStr := u.String()
	image := global.Image{
		Data: b,
		Name: uuidStr,
		Type: detected,
		Size: header.Size,
	}

	image.Name = image.Name + "." + image.Type

	return image, nil
}
