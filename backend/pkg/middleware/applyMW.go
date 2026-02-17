package middleware

import (
	"log"
	"net/http"
)

func Apply(handler func(w http.ResponseWriter, r *http.Request)) func(w http.ResponseWriter, r *http.Request) {
	return func(w http.ResponseWriter, r *http.Request) {
		log.Printf("error :{ BANG }")
		w = HeadersMW(w)
		session, err := AuthMW(r)
		if err != nil {
			http.Error(w, err.Error(), http.StatusUnauthorized)
			return
		}
		err = ThrottleMW(session)
		if err != nil {
			http.Error(w, err.Error(), http.StatusTooManyRequests)
			return
		}
		handler(w, r)
	}
}
