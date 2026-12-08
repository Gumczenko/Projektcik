
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS wallet_balances (
    user_id INTEGER NOT NULL,
    currency TEXT NOT NULL CHECK (
        currency IN ('PLN', 'EUR', 'USD', 'GBP', 'CHF')
    ),
    balance_minor INTEGER NOT NULL DEFAULT 0
        CHECK (balance_minor >= 0),
    PRIMARY KEY (user_id, currency),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK (
        type IN ('TOP_UP', 'BUY', 'SELL')
    ),
    from_currency TEXT,
    to_currency TEXT NOT NULL,
    from_amount_minor INTEGER,
    to_amount_minor INTEGER NOT NULL,
    applied_rate TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_transactions_user
ON transactions (user_id, created_at DESC);
