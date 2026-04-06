CREATE TABLE
    IF NOT EXISTS bans (
        email TEXT PRIMARY KEY,
        expiry DATETIME, -- if timeout this will be filled otherwise NULL
        created_at DATETIME NOT NULL DEFAULT (datetime ('now'))
    );