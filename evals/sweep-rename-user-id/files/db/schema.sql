CREATE TABLE documents (
  id INTEGER PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT NOT NULL
);
CREATE INDEX idx_documents_user_id ON documents (user_id);
