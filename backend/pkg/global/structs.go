package global

import (
	"time"
)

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
	Bio         string `json:"bio"`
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
	Image       ImageRequest
	Bio         string
	Token       string
	Expires     time.Time
}

type ImageRequest struct {
	Username string `json:"username"`
	Type     string `json:"type"`
	Image    []byte `json:"-"`
	Filename string `json:"filename"`
	MimeType string `json:"mimetype"`
	Size     int64  `json:"size"`
}

type Profile struct {
	ID          int
	Username    string
	FirstName   string
	LastName    string
	DateOfBirth string
	Gender      string
	Email       string
	CreatedAt   string
	Avatar      string
	Nickname    string
	Bio         string
	Posts       []UserPosts
}

type SessionToken struct {
	UserID  int
	Token   string
	Expires string
}

type CreatePostRequest struct {
	Title      string   `json:"title"`
	Content    string   `json:"content"`
	Categories []string `json:"categories"`
	Privacy    string   `json:"privacy"`
}

type PublicPosts struct {
	Username  string
	Title     string
	Content   string
	Image     string
	CreatedAt string
	// Comments []string
	// Likes    int
	// DisLikes int
}

type UserPosts struct {
	Title     string
	Content   string
	Image     string
	Privacy   int
	CreatedAt string
}

type CreateCommentRequest struct {
	PostID  int    `json:"postId"`
	Content string `json:"content"`
	Image   string `json:"image"`
}

type DeleteCommentRequest struct {
	CommentId int `json:"commentId"`
}

type DeletePostRequest struct {
	PostId int `json:"postId"`
}

type LikeRequest struct {
	Like int `json:"like"`
}
