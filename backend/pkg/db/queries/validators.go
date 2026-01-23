package queries

import (
	"log"
	"time"
)

func IsValidDate(date string) bool {
	t, err := time.Parse("2006-01-02", date)
	if err != nil {
		log.Println("date format error:", err)
		return false
	}
	return t.Format("2006-01-02") == date
}

func IsExpired(date string) bool {
	dateTime, err := time.Parse("2006-01-02", date)
	// dateTime, err := time.Parse(time.RFC3339, date)
	if err != nil {
		log.Println("IsExpired() -", "date:", date,"- ERROR:", "Invalid Date Format")
		return false
	}
	return time.Now().After(dateTime)
}