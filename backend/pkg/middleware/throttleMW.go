package middleware

import (
	"errors"
	// "log"
	"net/http"
	"strings"
	"sync"
	"time"
)

var (
	clients   = make(map[string]time.Time) // {192.168.20.20:(time since last Request)}
	clientsMu sync.Mutex
	
)

func ThrottleMW(w http.ResponseWriter, r *http.Request) error {
	clientsMu.Lock()
	defer clientsMu.Unlock()
	// log.Println(clients)

	ip := strings.Split(r.RemoteAddr, ":")[0]
	if lastRequest, found := clients[ip]; found && time.Since(lastRequest) < time.Second {
		http.Error(w, "Too many requests", http.StatusTooManyRequests)
		return errors.New("Blocked")
	}
	clients[ip] = time.Now()
	return nil
}

// can be done better, but ill do it later
func handlerThrottlerMW(handler func (w http.ResponseWriter, r *http.Request)) func (w http.ResponseWriter, r *http.Request) {
	return func(w http.ResponseWriter, r *http.Request) {}
}
