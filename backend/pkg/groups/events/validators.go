package events

import (
	"errors"
	"log"
	"time"
)

func IsValidEventTime(date string) bool {
	t, err := time.Parse("2006-01-02 15:04:05", date)
	if err != nil {
		log.Println("date format error:", err)
		return false
	}
	if time.Now().Before(t) {

	}
	return t.Format("2006-01-02 15:04:05") == date
}

func GetUTCTime(date string) (string, error) {
	t, err := time.Parse("2006-01-02 15:04:05", date)
	if err != nil {
		log.Println("date format error:", err)
		return "", err
	}
	if time.Now().After(t) {
		return "", errors.New("Can't create a new event in the past")
	}
	return t.UTC().Format("2006-01-02 15:04:05"), nil
}
