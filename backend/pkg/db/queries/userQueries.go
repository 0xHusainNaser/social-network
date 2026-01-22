package queries

import (
	"errors"
	"log"
	"social-network/pkg/global"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

func InsertNewUser(username, firstName, lastName, dateOfBirth, gender, email, password, nickname, bio string) error {

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		log.Println("error0:", err)
		return err
	}
	_, err = global.DB.Exec("INSERT INTO users (username,first_name,last_name,date_of_birth,gender,email,password_hash) VALUES (?,?,?,?,?,?,?)", username, firstName, lastName, dateOfBirth, gender, email, string(hashedPassword))
	if err != nil {
		return err
	}
	if nickname != "" {
		_, err = global.DB.Exec("UPDATE users SET nickname = (?) WHERE username = (?)", nickname, username)
	}
	if bio != "" {
		_, err = global.DB.Exec("UPDATE users SET bio = (?) WHERE username = (?)", bio, username)
	}
	return err
}

func CheckCredintial(username, password string) (int, error) {
	var userId int
	var hashedPassword string
	err := global.DB.QueryRow("SELECT user_id, password_hash FROM users WHERE username = ?", strings.ToLower(username)).Scan(&userId, &hashedPassword)
	if err != nil {
		err = global.DB.QueryRow("SELECT user_id, password_hash FROM users WHERE email = ?", strings.ToLower(username)).Scan(&userId, &hashedPassword)
		if err != nil {
			return 0, errors.New("invalid credentials")
		}
	}
	if bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(password)) != nil {
		return 0, errors.New("invalid credentials")
	}
	return userId, nil
}

func CheckUserExists(username, email string) (bool, string, error) {
	var exists int

	err := global.DB.QueryRow("SELECT COUNT(*) FROM users WHERE username = ?", username).Scan(&exists)
	if err != nil {
		return false, "", err
	}
	if exists > 0 {
		return true, "Username already taken", nil
	}

	err = global.DB.QueryRow("SELECT COUNT(*) FROM users WHERE email = ?", email).Scan(&exists)
	if err != nil {
		return false, "", err
	}
	if exists > 0 {
		return true, "Email already registered", nil
	}

	return false, "", nil
}

func AddProfileAvatar(username, image string) error {
	_, err := global.DB.Exec("UPDATE users SET avatar = (?) WHERE username = (?)", image, username)
	return err
}
