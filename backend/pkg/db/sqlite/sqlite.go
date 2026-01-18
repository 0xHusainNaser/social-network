package sqlite

import (
	"database/sql"
	"log"
	"os"
	"path/filepath"

	"social-network/pkg/global"

	"github.com/golang-migrate/migrate/v4"
	"github.com/golang-migrate/migrate/v4/database/sqlite3"
	_ "github.com/golang-migrate/migrate/v4/source/file"
	_ "github.com/mattn/go-sqlite3"
)

func InitDB() *sql.DB {
	// flags := os.Args[1]

	cwd, err := os.Getwd()
	if err != nil {
		log.Fatal(err)
	}

	dbPath, migrationsDir := resolvePaths(cwd)

	if err := os.MkdirAll(filepath.Dir(dbPath), 0o755); err != nil {
		log.Fatal(err)
	}

	db, err := sql.Open("sqlite3", dbPath)
	if err != nil {
		log.Fatal(err)
	}

	if err := db.Ping(); err != nil {
		log.Fatal(err)
	}

	global.DB = db

	if err := runMigrations(db, migrationsDir); err != nil {
		log.Fatal(err)
	}

	return db
}

func resolvePaths(cwd string) (dbPath, migrationsDir string) {
	dbPath = filepath.Join("backend", "social.db")
	migrationsDir = filepath.Join("backend", "pkg", "db", "migrations", "sqlite")

	if filepath.Base(cwd) == "backend" {
		dbPath = "social.db"
		migrationsDir = filepath.Join("pkg", "db", "migrations", "sqlite")
	}

	return
}

func runMigrations(db *sql.DB, migrationsDir string) error {
	absDir, err := filepath.Abs(migrationsDir)
	if err != nil {
		return err
	}

	driver, err := sqlite3.WithInstance(db, &sqlite3.Config{})
	if err != nil {
		return err
	}

	m, err := migrate.NewWithDatabaseInstance(
		"file://"+absDir,
		"sqlite3",
		driver,
	)
	if err != nil {
		return err
	}
	defer func() {
		if _, err := m.Close(); err != nil {
			log.Println("migration close error:", err)
		}
	}()

	if err := m.Up(); err != nil && err != migrate.ErrNoChange {
		return err
	}

	return nil
}
