package wssec

import (
	"net/http"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"

	"github.com/gorilla/websocket"
)

const path = "WebSocket"

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true }, // Allow all connections
}

var (
	Connections = make(map[int]chan<- Notification)
)

type Notification struct {
	Category string // [group | direct | notify-group | notify-follow | notify-event]
	Action   string // [new | modify | delete]
	ObjectID int // just the fucking ID
}

func HandlerWebSocket(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	ws, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}
	conn := make(chan Notification)
	Connections[session.UserID] = conn

	defer func() {
		delete(Connections, session.UserID)
		ws.Close()
	}()

	for notification := range conn {
		err := ws.WriteJSON(notification)
		if err != nil {
			return
		}
	}
}
