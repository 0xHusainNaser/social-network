package global

import "time"

type LoginRequest struct {
	Username string `json:"username"`
	Password string `json:"password"`
}

type RegisterRequest struct {
	Username    string `json:"username"`
	FirstName   string `json:"firstName"`
	LastName    string `json:"lastName"`
	DateOfBirth string `json:"dateOfBirth"`
	Gender      string `json:"gender"`
	Email       string `json:"email"`
	Password    string `json:"password"`
	Nickname    string `json:"nickName"`
}

type VerifyRequest struct {
	Email string `json:"email"`
	Token string `json:"token"`
}

type ResendCodeRequest struct {
	Email string `json:"email"`
}


type PendingUser struct {
	Username    string
	FirstName   string
	LastName    string
	DateOfBirth string
	Gender      string
	Email       string
	Password    string
	Nickname    string
	Token       string
	Expires     time.Time
}
