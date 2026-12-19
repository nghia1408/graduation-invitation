CREATE TABLE IF NOT EXISTS responses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 100),
  message TEXT NOT NULL CHECK(length(message) <= 1000),
  attendance TEXT NOT NULL CHECK(attendance IN ('yes', 'no', 'maybe', 'wish')),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS responses_created_at ON responses(created_at);
