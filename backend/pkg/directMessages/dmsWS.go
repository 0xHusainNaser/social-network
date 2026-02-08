package directmessages

// ! please delete this.

// import (
// 	"encoding/json"
// 	"fmt"
// 	"net/http"
// 	"social-network/pkg/db/queries"
// 	"social-network/pkg/global"
// 	"social-network/pkg/middleware"
// 	"social-network/pkg/responses"
// 	"social-network/pkg/wssec"
// 	"strconv"

// 	"github.com/gorilla/websocket"
// )

// var upgrader = websocket.Upgrader{
// 	CheckOrigin: func(r *http.Request) bool { return true }, // Allow all connections
// }

// func HandlerDirectMessagesWS(w http.ResponseWriter, r *http.Request) {
// 	receiverID, err := strconv.Atoi(r.URL.Query().Get("userId"))
// 	if err != nil {
// 		responses.InternalError(w, err, path)
// 		return
// 	}

// 	session, _ := middleware.AuthMW(r)
// 	var message global.DMWSMessage

// 	// check if can chat with the other user // ! turn this into a function
// 	followings, err := queries.GetFollowings(session.UserID)
// 	if err != nil {
// 		responses.DBError(w, err, path)
// 		return
// 	}
// 	followers, err := queries.GetFollowers(session.UserID)
// 	if err != nil {
// 		responses.DBError(w, err, path)
// 		return
// 	}
// 	if _, exist := followers[receiverID]; !exist {
// 		if _, exist := followings[receiverID]; !exist {
// 			responses.Forbidden(w, path)
// 			return
// 		}
// 	}
// 	receiverUsername, err := queries.GetUsernameByID(receiverID)
// 	if err != nil {
// 		responses.DBError(w, err, path)
// 		return
// 	}

// 	// upgrade to ws
// 	ws, err := upgrader.Upgrade(w, r, nil)
// 	if err != nil {
// 		responses.InternalError(w, err, path)
// 		return
// 	}
// 	defer ws.Close()
// 	ws.WriteMessage(websocket.TextMessage, []byte("connected with: "+receiverUsername))

// 	for {
// 		_, msg, err := ws.ReadMessage()
// 		if err != nil {
// 			fmt.Println("read error:", err)
// 			break
// 		}
// 		err = json.Unmarshal(msg, &message)
// 		if err != nil {
// 			ws.WriteMessage(websocket.TextMessage, []byte("invalid message"))
// 			continue
// 		}
// 		if !wssec.Authenticated(session.UserID, message.Session) {
// 			ws.WriteMessage(websocket.TextMessage, []byte("Unauthorized - 401"))
// 			break
// 		}

// 		if err := ws.WriteJSON(message); err != nil {
// 			fmt.Println("write error:", err)
// 			break
// 		}
// 		fmt.Printf("Received: %s\n", msg)
// 	}

// }
