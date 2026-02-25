CREATE TABLE
    IF NOT EXISTS bans (
        email TEXT PRIMARY KEY,
        expiry TEXT DEFAULT (NULL), -- if timeout this will be filled otherwise NULL
        created_at TEXT NOT NULL DEFAULT (datetime ('now')),
    );