-- Existing private replies stay private. Only new explicit public submissions appear.
ALTER TABLE responses ADD COLUMN is_public INTEGER NOT NULL DEFAULT 0 CHECK(is_public IN (0, 1));
CREATE INDEX IF NOT EXISTS responses_public ON responses(is_public);
