package wssec

import (
	"log"
	"net/http"
	"social-network/pkg/middleware"
	"social-network/pkg/responses"
	"sync"

	"github.com/gorilla/websocket"
)

// ! notifications are not yet completed, i think.

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true }, // Allow all connections
}

var (
	Connections = make(map[int]*Connection) // map[UserID]Connection
)

type Connection struct {
	Chan chan<- Notification
	Conn *websocket.Conn
	Mu   sync.Mutex
}

const (
	path        = "WebSocket"
	ControlCat  = "control"
	CloseAction = "close"
)

type Notification struct {
	Category string `json:"category"` // [group | direct | notify-group | notify-follow | notify-event]
	Action   string `json:"action"`   // [new | modify | delete]
	ObjectID string `json:"objectId"` // just the fucking ID
}

// this websocket is not for sending information,
// its only for receiving notifications.
//
// notifications will look like this {category:"_", action:"_", objectId:int}.
//
// categories can be either one of the following:
// [group | direct | notify-group | notify-follow | notify-event],
// group: group message,
// direct: direct message,
// notify-{type}: you got a notification of the given type.
//
// actions can be either of the following:
// [new | modify | delete].
func HandlerWebSocket(w http.ResponseWriter, r *http.Request) {
	session, _ := middleware.AuthMW(r)
	ws, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		responses.InternalError(w, err, path)
		return
	}

	// clear previous connections
	if connection, exists := Connections[session.UserID]; exists {
		select {
		case connection.Chan <- Notification{Category: ControlCat, Action: CloseAction}:
		default:
		}
		connection.Conn.Close()
	}

	channel := make(chan Notification)
	connection := Connection{Chan: channel, Conn: ws}
	Connections[session.UserID] = &connection

	go readLoop(&connection)

	// handle connection
	for notification := range channel {
		if notification.Category == ControlCat {
			switch notification.Action {
			case CloseAction:
				// am not sure that we need this, maybe we can just delete it.
				if c, ok := Connections[session.UserID]; !ok || c.Conn == ws {
					delete(Connections, session.UserID)
				}
				return
			default:
				log.Printf("error %s:{ INVALID CONTROL ACTION }", path)
			}
			continue
		}

		connection.Mu.Lock()
		err := ws.WriteJSON(notification)
		connection.Mu.Unlock()
		if err != nil {
			log.Printf("error %s:{ SAD } - %v", path, err)
			return
		}
	}
}

func readLoop(conn *Connection) {
	log.Printf("error %s:{ dsh }", path)
	defer func() {
		log.Printf("error %s:{ 6fa }", path)
		select {
		case conn.Chan <- Notification{Category: ControlCat, Action: CloseAction}:
		default:
		}
		conn.Conn.Close()
	}()
	for {
		_, _, err := conn.Conn.ReadMessage()
		if err != nil {
			return
		}
	}
}
