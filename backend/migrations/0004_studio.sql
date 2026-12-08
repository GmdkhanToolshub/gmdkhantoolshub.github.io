-- GM AI App Studio: monthly quota, generation log for cost monitoring, and per-member limit overrides.
CREATE TABLE IF NOT EXISTS studio_usage (
  user_id TEXT NOT NULL,
  month TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, month)
);

-- prompts and generated files are NOT stored on the server
CREATE TABLE IF NOT EXISTS studio_generations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  at TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT,
  status TEXT NOT NULL CHECK (status IN ('running','done','failed')),
  input_tokens INTEGER NOT NULL DEFAULT 0,
  output_tokens INTEGER NOT NULL DEFAULT 0,
  error TEXT
);
CREATE INDEX IF NOT EXISTS idx_studio_generations_at ON studio_generations(at);
CREATE INDEX IF NOT EXISTS idx_studio_generations_user ON studio_generations(user_id, at);

CREATE TABLE IF NOT EXISTS studio_limits (
  user_id TEXT PRIMARY KEY,
  monthly_limit INTEGER NOT NULL
);
