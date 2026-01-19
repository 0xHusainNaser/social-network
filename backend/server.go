package main

import (
	"log"
	"net/http"
	"path/filepath"
	"social-network/pkg/auth"
	"social-network/pkg/db/sqlite"
	"social-network/pkg/global"
)

func main() {
	dbPath := filepath.Join("data", "app.db")
	// Folder with .sql migration files:
	migrationsPath := filepath.Join("pkg", "db", "migrations", "sqlite")

	global.DB = sqlite.MustInit(dbPath, migrationsPath)
	defer global.DB.Close()

	log.Println("DB ready + migrations applied.")
	http.HandleFunc("/api/login", auth.LoginHandler)

	log.Println("Server start on http://localhost:9090")
	log.Fatal(http.ListenAndServe(":9090", nil))

}
