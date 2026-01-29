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
		log.Println("IsExpired() -", "date:", date, "- ERROR:", "Invalid Date Format")
		return false
	}
	return time.Now().After(dateTime)
}

func IsValidDateTime(date string) bool {
	t, err := time.Parse("2006-01-02 15:04:05", date)
	if err != nil {
		log.Println("date format error:", err)
		return false
	}
	return t.Format("2006-01-02 15:04:05") == date
}


// Year: "2006" "06"
// Month: "Jan" "January" "01" "1"
// Day of the week: "Mon" "Monday"
// Day of the month: "2" "_2" "02"
// Day of the year: "__2" "002"
// Hour: "15" "3" "03" (PM or AM)
// Minute: "4" "04"
// Second: "5" "05"
// AM/PM mark: "PM"
// Numeric time zone offsets format as follows:

// "-0700"     ±hhmm
// "-07:00"    ±hh:mm
// "-07"       ±hh
// "-070000"   ±hhmmss
// "-07:00:00" ±hh:mm:ss