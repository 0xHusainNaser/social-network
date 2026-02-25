PRAGMA foreign_keys = ON;

CREATE TABLE
  IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth DATE NOT NULL, -- stored as TEXT typically (YYYY-MM-DD)
    gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT (datetime ('now')),
    role TEXT NOT NULL DEFAULT ('user') CHECK (role IN ('owner', 'admin', 'moderator', 'user')),
    privacy_level INTEGER NOT NULL DEFAULT 0 CHECK (privacy_level IN (0, 1)), -- 0(public) , 1(private)
    avatar TEXT,
    nickname TEXT,
    bio TEXT,
    banned INTEGER NOT NULL DEFAULT 0 CHECK (privacy_level IN (0, 1)) -- 0 (not banned), 1 (banned)
  );

CREATE INDEX IF NOT EXISTS idx_users_username ON users (username);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);