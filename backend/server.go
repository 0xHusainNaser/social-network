package main

import (
	"log"
	"path/filepath"
	"social-network/pkg/db/sqlite"
)

func main() {
	dbPath := filepath.Join("data", "app.db")
	// Folder with .sql migration files:
	migrationsPath := filepath.Join("pkg", "db", "migrations", "sqlite")

	db := sqlite.MustInit(dbPath, migrationsPath)
	defer db.Conn.Close()

	log.Println("DB ready + migrations applied.")


}