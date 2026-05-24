package queries

import (
	"database/sql"
	"errors"
	"log"
	"social-network/pkg/global"
	"strings"
	"time"

	"golang.org/x/crypto/bcrypt"
)

func InsertNewUser(username, firstName, lastName, dateOfBirth, gender, email, password, nickname, bio, privacy string) error {

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		log.Println("error0:", err)
		return err
	}
	privacyInt := global.Public
	if privacy == "private" {
		privacyInt = global.Private
	}
	_, err = global.DB.Exec("INSERT INTO users (username,first_name,last_name,date_of_birth,gender,email,password_hash,privacy_level) VALUES (?,?,?,?,?,?,?,?)", username, firstName, lastName, dateOfBirth, gender, email, string(hashedPassword), privacyInt)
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

func CheckCredential(username, password string) (int, error) {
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

func GetUsernameByID(userId int) (string, error) {
	var username string
	if err := global.DB.QueryRow("SELECT username FROM users WHERE user_id = ?", userId).Scan(&username); err != nil {
		return "", err
	}
	return username, nil
}

func GetUserIdByUsername(username string) (int, error) {
	var userId int
	if err := global.DB.QueryRow("SELECT user_id FROM users WHERE username = ?", username).Scan(&userId); err != nil {
		return -1, err
	}
	return userId, nil
}

func GetUserProfile(userID int) (global.Profile, error) {
	var profile global.Profile
	query := "SELECT user_id, role, username, first_name, last_name, COALESCE(strftime('%Y-%m-%d', date_of_birth), '') AS date_of_birth, gender, email, COALESCE(strftime('%Y-%m-%d', created_at), '') AS created_at, COALESCE(avatar, '') AS avatar, COALESCE(nickname, '') AS nickname, COALESCE(bio, '') AS bio,privacy_level FROM users WHERE user_id = ?"
	err := global.DB.QueryRow(query, userID).Scan(
		&profile.ID,
		&profile.Role,
		&profile.Username,
		&profile.FirstName,
		&profile.LastName,
		&profile.DateOfBirth,
		&profile.Gender,
		&profile.Email,
		&profile.CreatedAt,
		&profile.Avatar,
		&profile.Nickname,
		&profile.Bio,
		&profile.Privacy,
	)
	if err != nil {
		return profile, err
	}
	return profile, nil
}

func GetUserPrivacyLevel(userID int) (int, error) {
	query := `
		SELECT privacy_level
		FROM users
		WHERE user_id = ?
	`
	var id int
	err := global.DB.QueryRow(query, userID).Scan(&id)
	if err != nil {
		return 0, err
	}
	return id, nil
}

func CheckIfUsers(usersId []int) error {
	query := `
		SELECT user_id
		FROM users
		WHERE user_id = ?
	`
	for _, id := range usersId {
		var userId int
		err := global.DB.QueryRow(query, id).Scan(&userId)
		if err != nil {
			return err
		}
	}
	return nil
}

func CheckUserByEmail(email string) int {
	query := `
		SELECT user_id 
		From users
		WHERE email = ?
	`
	var exist int
	global.DB.QueryRow(query, email).Scan(&exist)
	log.Println(email)
	log.Println(exist)
	return exist
}

func EmailExists(Email string) bool {
	query := `
		SELECT NULL
		From users
		WHERE Email = ?
	`
	err := global.DB.QueryRow(query, Email).Scan()
	return err == sql.ErrNoRows
}

func UsernameExists(username string) bool {
	query := `
		SELECT username 
		From users
		WHERE username = ?
	`
	err := global.DB.QueryRow(query, username).Scan()
	return err == sql.ErrNoRows
}
func UpdateProfile(profile global.Profile) error {
	query := `
		UPDATE users
		SET username = ?, first_name = ?,  last_name = ?,  date_of_birth = ?,  gender = ?,  privacy_level = ?,  avatar = ?,  nickname = ?,  bio = ?
		WHERE user_id = ?
	`
	_, err := global.DB.Exec(query, profile.Username, profile.FirstName, profile.LastName, profile.DateOfBirth, profile.Gender, profile.Privacy, profile.Avatar, profile.Nickname, profile.Bio, profile.ID)
	return err
}

func AvatarExist(userId int) bool {
	query := `
		SELECT avatar
		FROM users
		WHERE user_id = ?
	`
	var avatar sql.NullString
	global.DB.QueryRow(query, userId).Scan(&avatar)
	return avatar.Valid && avatar.String != ""
}

func NicknameExist(userId int) bool {
	query := `
		SELECT nickname
		FROM users
		WHERE user_id = ?
	`
	var nickname sql.NullString
	global.DB.QueryRow(query, userId).Scan(&nickname)
	return nickname.Valid && nickname.String != ""
}

func BioExist(userId int) bool {
	query := `
		SELECT bio
		FROM users
		WHERE user_id = ?
	`
	var bio sql.NullString
	global.DB.QueryRow(query, userId).Scan(&bio)
	return bio.Valid && bio.String != ""
}

func DeleteAvatar(userId int) (string, error) {
	var avatar string
	query := `
		SELECT avatar
		FROM users
		WHERE user_id = ?
	`
	if err := global.DB.QueryRow(query, userId).Scan(&avatar); err != nil {
		return "", err
	}

	query = `
		UPDATE users
		SET avatar = NULL
		WHERE user_id = ?
	`
	_, err := global.DB.Exec(query, userId)
	return avatar, err
}

func DeleteNickname(userId int) error {
	query := `
		UPDATE users
		SET nickname = NULL
		WHERE user_id = ?
	`
	_, err := global.DB.Exec(query, userId)
	return err
}

func DeleteBio(userId int) error {
	query := `
		UPDATE users
		SET bio = NULL
		WHERE user_id = ?
	`
	_, err := global.DB.Exec(query, userId)
	return err
}

func GetUserRole(userId int) (string, error) {
	query := `
		SELECT role
		FROM users
		WHERE user_id = ?;
	`
	var role string
	err := global.DB.QueryRow(query, userId).Scan(&role)
	return role, err
}

func GetAllUsers() ([]global.UserInfo, error) {
	query := `
		SELECT user_id, username, role, gender, date_of_birth
		FROM users
	`
	users := make([]global.UserInfo, 0)

	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var user global.UserInfo
		err := rows.Scan(&user.ID, &user.Username, &user.Role,&user.Gender,&user.DateOfBirth)
		if err != nil {
			return nil, err
		}
		users = append(users, user)
	}
	return users, err
}

func UpdateUserRole(userId int, role string) error {
	query := `
		UPDATE users
		SET role = ?
		WHERE user_id = ?;
	`
	_, err := global.DB.Exec(query, role, userId)
	return err
}

func DeleteUser(userId int) error {
	query := `
		DELETE FROM users
		WHERE user_id = ?;
	`
	_, err := global.DB.Exec(query, userId)
	return err
}

func GetUserEmail(userId int) (string, error) {
	query := `
		SELECT email
		FROM users
		WHERE user_id = ?;
	`
	var email string
	err := global.DB.QueryRow(query, userId).Scan(&email)
	return email, err
}

func BanUser(email string, expiry *time.Time) error {
	query := `
		INSERT INTO bans (email, expiry) VALUES (?, ?)
	`

	if expiry != nil {
		utc := expiry.UTC()
		_, err := global.DB.Exec(query, email, utc)
		return err
	}

	_, err := global.DB.Exec(query, email, nil)
	return err
}

func UnBanUser(email string) error {
	query := `
		DELETE FROM bans
		WHERE email = ?
	`

	_, err := global.DB.Exec(query, email)
	return err
}

func GetBannedUsers() ([]global.BannedUsers, error) {
	query := `
		SELECT u.user_id, u.username, u.role , COALESCE(strftime('%Y-%m-%d %H:%M:%S', b.expiry), 'Forever') AS expiry
		FROM bans as b
		JOIN users as u ON b.email = u.email
	`
	users := make([]global.BannedUsers, 0)

	rows, err := global.DB.Query(query)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var user global.BannedUsers
		err := rows.Scan(&user.ID, &user.Username, &user.Role, &user.Expiry)
		if err != nil {
			return nil, err
		}
		users = append(users, user)
	}
	return users, err

}

func IsBanned(email string) (bool, error) {
	query := `
		SELECT email
		FROM bans
		WHERE email = ?
	`

	var foundEmail string
	err := global.DB.QueryRow(query, email).Scan(&foundEmail)
	if err != nil {
		if err == sql.ErrNoRows {
			return false, nil
		}
		return false, err
	}

	return true, nil
}

func GetBanExpiry(email string) (*time.Time, error) {
	query := `
		SELECT expiry
		FROM bans
		WHERE email = ?
	`

	var expiry sql.NullTime

	err := global.DB.QueryRow(query, email).Scan(&expiry)
	if err != nil {
		return nil, err
	}

	if !expiry.Valid {
		return nil, nil
	}

	return &expiry.Time, nil
}

func GetUsersIdAndNames(userId int) (map[int]string, error) {
	query := `
		SELECT user_id, username
		FROM users
		WHERE user_id != ?
	`
	rows, err := global.DB.Query(query, userId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	users := make(map[int]string)
	for rows.Next() {
		var id int
		var username string
		err := rows.Scan(&id, &username)
		if err != nil {
			return nil, err
		}
		users[id] = username
	}
	if rows.Err() != nil {
		return nil, err
	}
	return users, nil
}
