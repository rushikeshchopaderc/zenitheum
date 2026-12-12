-- Résumés are stored in Neon Object Storage (a private bucket); only the object key is kept here.
-- resume_url / resume_file_id stay for résumés that were saved to Google Drive earlier.
ALTER TABLE applications ADD COLUMN IF NOT EXISTS resume_key text;
