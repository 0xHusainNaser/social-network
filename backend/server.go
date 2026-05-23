//* make the backend reject invalid inputs and **DO NOT ADD THEM TO THE DB**
//* when registering with the same username the backend accepts and does nothing in the DB, no errors shown
//* handle when a non unique username or email is given. the back end should notify the front end and it should be handled there.
//* check banned users before login
//* add expiry for tokens

//! when delete user need to remove any image in upload folder that related to there
//! other users cannot see my blocks
//! add administrative abilities on group
//! add an api to get all users list in the following format:
// {
//   1: "username1",
//   2: "username2",
// }
//! one can send random notifications to people that do not exist, fix it please

package main

import (
	"log"
	"net/http"

	"social-network/pkg/db/sqlite"
	"social-network/pkg/global"
	"social-network/pkg/httpx"
	"social-network/pkg/middleware"
)

func main() {
	sqlite.LoadDB()
	defer global.DB.Close()
	httpx.Routes()
	middleware.StartLimiterCleanup()
	middleware.StartLogger()
	middleware.StartLogsCleanup()
	log.Println("Server start on http://localhost:9090")
	log.Fatal(http.ListenAndServe(":9090", nil))

}
