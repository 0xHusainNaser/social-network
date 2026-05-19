package middleware

import (
	"net/http"
	"social-network/pkg/global"
)

func Apply(handler func(w http.ResponseWriter, r *http.Request)) func(w http.ResponseWriter, r *http.Request) {
	return func(w http.ResponseWriter, r *http.Request) {
		Logger(r)
		w = HeadersMW(w, r)
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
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
		if !IsUserBanned(w, session.UserID) {
			return
		}

		if global.IsMaintenanceMode && !IsAdmin(session.UserID) {
			http.Error(w, "Server Currently Under Maintenance!", http.StatusServiceUnavailable)
			return
		}

		handler(w, r)
	}
}

func PublicApply(handler func(w http.ResponseWriter, r *http.Request)) func(w http.ResponseWriter, r *http.Request) {
	return func(w http.ResponseWriter, r *http.Request) {
		Logger(r)
		w = HeadersMW(w, r)
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		handler(w, r)
	}
}
