package main

import (
	"log"
	"path/filepath"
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


}