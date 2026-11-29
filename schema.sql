CREATE TABLE IF NOT EXISTS links (
  slug TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  edit_key_hash TEXT NOT NULL,
  clicks INTEGER DEFAULT 0,
  created_at INTEGER,
  expires_at INTEGER,
  disabled INTEGER DEFAULT 0,
  qr_json TEXT,
  qr_img TEXT
);
CREATE TABLE IF NOT EXISTS bios (
  username TEXT PRIMARY KEY,
  display_name TEXT, bio TEXT, avatar TEXT, theme TEXT,
  links_json TEXT, socials_json TEXT, avatar_img TEXT, qr_center TEXT, edit_key_hash TEXT NOT NULL,
  views INTEGER DEFAULT 0, created_at INTEGER, updated_at INTEGER,
  disabled INTEGER DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, target TEXT, reason TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS ratelimit (k TEXT PRIMARY KEY, n INTEGER, reset INTEGER);
CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, topic TEXT, name TEXT, email TEXT, message TEXT, created_at INTEGER, status TEXT DEFAULT 'new');
CREATE TABLE IF NOT EXISTS blocked_domains (domain TEXT PRIMARY KEY);

-- Upgrading an older database (run once each, ignore "duplicate column" errors):
-- ALTER TABLE bios ADD COLUMN avatar_img TEXT;
-- ALTER TABLE bios ADD COLUMN socials_json TEXT;
-- ALTER TABLE bios ADD COLUMN qr_center TEXT;
-- ALTER TABLE links ADD COLUMN qr_json TEXT;
-- ALTER TABLE links ADD COLUMN qr_img TEXT;
