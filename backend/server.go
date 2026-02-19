//! make the backend reject invalid inputs and **DO NOT ADD THEM TO THE DB**
//! Fix frontend date validator
//! when registering with the same username the backend accepts and does nothing in the DB, no errors shown
//! handle when a non unique username or email is given. the back end should notify the front end and it should be handled there.

//* login with intra
//! ban user and (reports)
//! upload video and maybe do degrade
//! edit chat message

//! block users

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
	middleware.StartLogsCleanup()
	log.Println("Server start on http://localhost:9090")
	log.Fatal(http.ListenAndServe(":9090", nil))

}
