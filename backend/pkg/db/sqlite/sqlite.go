package sqlite

import (
	"database/sql"
	"fmt"
	"log"
	"os"
	"path/filepath"

	"social-network/pkg/global"

	"github.com/golang-migrate/migrate/v4"
	"github.com/golang-migrate/migrate/v4/database/sqlite3"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	_ "github.com/mattn/go-sqlite3"
)

// Open opens the sqlite database file, enables FK, and returns the connection.
func Open(dbPath string) (*sql.DB, error) {
	if err := os.MkdirAll(filepath.Dir(dbPath), 0o755); err != nil {
		return nil, fmt.Errorf("create db dir: %w", err)
	}

	conn, err := sql.Open("sqlite3", dbPath+"?_busy_timeout=1000")
	if err != nil {
		return nil, fmt.Errorf("open sqlite: %w", err)
	}

	// Good defaults
	if _, err := conn.Exec(`PRAGMA foreign_keys = ON;`); err != nil {
		conn.Close()
		return nil, fmt.Errorf("enable foreign keys: %w", err)
	}

	if _, err := conn.Exec(`PRAGMA journal_mode=WAL;`); err != nil {
		return nil, fmt.Errorf("DB WAL mode error: %w", err)
	}

	// if _, err := conn.Exec(``); err != nil {
	// 	return nil, fmt.Errorf(": %w", err)
	// }
	// Verify the connection is actually usable
	if err := conn.Ping(); err != nil {
		conn.Close()
		return nil, fmt.Errorf("ping sqlite: %w", err)
	}

	return conn, nil
}

// ApplyMigrations runs golang-migrate migrations from a local folder.
func ApplyMigrations(conn *sql.DB, migrationsDir string) error {
	driver, err := sqlite3.WithInstance(conn, &sqlite3.Config{})
	if err != nil {
		return fmt.Errorf("migrate driver: %w", err)
	}

	// migrationsDir must be a file:// URL
	m, err := migrate.NewWithDatabaseInstance(migrationsDir, "sqlite3", driver)
	if err != nil {
		return fmt.Errorf("migrate init: %w", err)
	}

	err = m.Up()
	if err != nil && err != migrate.ErrNoChange {
		return fmt.Errorf("migrate up: %w", err)
	}

	return nil
}

// MustInit is a helper you call on startup.
func MustInit(dbPath string, migrationsPathOnDisk string) *sql.DB {
	db, err := Open(dbPath)
	if err != nil {
		panic(err)
	}

	absMigrations, err := filepath.Abs(migrationsPathOnDisk)
	if err != nil {
		panic(err)
	}

	// IMPORTANT: golang-migrate needs file://
	migrationsURL := "file://" + absMigrations

	if err := ApplyMigrations(db, migrationsURL); err != nil {
		db.Close()
		panic(err)
	}

	return db
}

func LoadDB() {
	dbPath := filepath.Join("data", "app.db")
	// Folder with .sql migration files:
	migrationsPath := filepath.Join("pkg", "db", "migrations", "sqlite")

	global.DB = MustInit(dbPath, migrationsPath)

	log.Println("DB ready + migrations applied.")
}
