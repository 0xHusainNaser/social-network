CREATE TABLE
    IF NOT EXISTS users (
        id TEXT PRIMARY KEY, -- UUID
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        date_of_birth DATE NOT NULL,
        avatar_path TEXT, -- optional
        nickname TEXT, -- optional
        about_me TEXT, -- optional
        is_private BOOLEAN NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );