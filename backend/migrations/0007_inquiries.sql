-- GM Intelligence Hub: business enquiries, kept only for replying and follow-up.
CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  type TEXT NOT NULL, name TEXT NOT NULL, organisation TEXT NOT NULL, industry TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT '', contact TEXT NOT NULL, message TEXT NOT NULL, source TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new', follow_up_on TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS inquiries_status ON inquiries(status, created_at);
