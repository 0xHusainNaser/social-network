package users

import (
	"net/http"
	"social-network/pkg/auth"
	"social-network/pkg/db/queries"
	"social-network/pkg/global"
	"social-network/pkg/images"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
)

/*
!must be form

	{
		username:"",
		firstName:"",
		lastName:"",
		dateOfBirth:"",
		gender:"",
		nickName:"",
		bio:"",
		privacy:"",
		avatar:""
	}
*/
func handlePatch(w http.ResponseWriter, r *http.Request) {
	var request global.Profile
	session, _ := middleware.AuthMW(r)
	profile, err := queries.GetUserProfile(session.UserID)
	if err != nil {
		responses.DBError(w, err, path)
		return
	}
	request.ID = session.UserID

	request.Username = r.FormValue("username")
	if request.Username == "" {
		request.Username = profile.Username
	} else {
		if !queries.UsernameExists(request.Username) {
			responses.InvalidRequest(w, path)
			return
		}
	}
	request.FirstName = r.FormValue("firstName")
	if request.FirstName == "" {
		request.FirstName = profile.FirstName
	}
	request.LastName = r.FormValue("lastName")
	if request.LastName == "" {
		request.LastName = profile.LastName
	}
	request.DateOfBirth = r.FormValue("dateOfBirth")
	if request.DateOfBirth == "" {
		request.DateOfBirth = profile.DateOfBirth
	}
	request.Gender = r.FormValue("gender")
	if request.Gender == "" {
		request.Gender = profile.Gender
	}
	request.Nickname = r.FormValue("nickName")
	if request.Nickname == "" {
		request.Nickname = profile.Nickname
	}
	request.Bio = r.FormValue("bio")
	if request.Bio == "" {
		request.Bio = profile.Bio
	}
	p := r.FormValue("privacy")
	if p != "" {
		if p == "private" {
			request.Privacy = global.Private
		} else if p == "public" {
			request.Privacy = global.Public
		} else {
			responses.InvalidRequest(w, path)
			return
		}
	} else {
		request.Privacy = profile.Privacy
	}

	if !auth.IsValidUpdate(request) {
		responses.InvalidRequest(w, path)
		return
	}

	file, fh, err := r.FormFile("avatar")
	if err == nil {
		image, err := images.HandleImage(file, fh)
		if err != nil {
			responses.InvalidRequest(w, path)
			return
		}
		request.Avatar = image.Name
		defer file.Close()
	} else {
		request.Avatar = profile.Avatar
	}
	if err = queries.UpdateProfile(request); err != nil {
		responses.DBError(w, err, path)
		return
	}
	responses.SuccussOK(w, path)

}
