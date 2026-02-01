package groupchats

import (
	"unicode"
)

func IsValidBody(body string) bool {
	if len(body) < 1 || len(body) > 250 {
		return false
	}
	for _, r := range body {
		if !unicode.IsPrint(r) {
			return false
		}
	}
	return true
}
