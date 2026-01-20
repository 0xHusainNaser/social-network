package main

import (
	"log"
	"net/http"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/httpx"
)

func main() {
	sqlite.LoadDB()
	httpx.Routes()

	log.Println("Server start on http://localhost:9090")
	log.Fatal(http.ListenAndServe(":9090", nil))

}
