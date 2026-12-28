CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  player TEXT NOT NULL,
  level_id TEXT NOT NULL,
  percent INTEGER NOT NULL,
  hz INTEGER NOT NULL DEFAULT 60,
  mobile INTEGER NOT NULL DEFAULT 0,
  evidence_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  submitted_at TEXT NOT NULL,
  reviewed_at TEXT,
  reviewed_by TEXT,
  denial_reason TEXT
);
CREATE INDEX IF NOT EXISTS records_status_submitted ON records(status, submitted_at);
CREATE INDEX IF NOT EXISTS records_level_status ON records(level_id, status);

CREATE TABLE IF NOT EXISTS moderators (
  github_username TEXT PRIMARY KEY COLLATE NOCASE,
  added_at TEXT NOT NULL,
  added_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth_states (
  state TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL
);
