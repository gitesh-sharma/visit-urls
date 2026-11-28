CREATE TABLE IF NOT EXISTS links (
  slug TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  edit_key_hash TEXT NOT NULL,
  clicks INTEGER DEFAULT 0,
  created_at INTEGER,
  expires_at INTEGER,
  disabled INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS bios (
  username TEXT PRIMARY KEY,
  display_name TEXT, bio TEXT, avatar TEXT, theme TEXT,
  links_json TEXT, edit_key_hash TEXT NOT NULL,
  views INTEGER DEFAULT 0, created_at INTEGER, updated_at INTEGER,
  disabled INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, target TEXT, reason TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS blocked_domains (domain TEXT PRIMARY KEY);
