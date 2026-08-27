-- CareerOS Offline-First Desktop Schema Migration 002: Career Plan Engine & Evidence Tracking

-- 1. Career Tracks Table (5 Primary Tracks)
CREATE TABLE IF NOT EXISTS career_tracks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  target_weekly_hours REAL NOT NULL DEFAULT 4.0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 2. Validation Cycles (7-Stage Workflow)
CREATE TABLE IF NOT EXISTS validation_cycles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  track_id INTEGER REFERENCES career_tracks(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'learn' CHECK (stage IN ('learn', 'test_1', 'review', 'test_2', 'evidence', 'definition_of_done', 'complete')),
  learn_notes TEXT,
  test_1_score TEXT,
  test_1_date TEXT,
  review_notes TEXT,
  test_2_score TEXT,
  test_2_date TEXT,
  evidence_summary TEXT,
  evidence_url TEXT,
  definition_of_done_json TEXT NOT NULL DEFAULT '[]',
  review_date TEXT,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'completed', 'review_pending')),
  confidence_level TEXT NOT NULL DEFAULT 'medium' CHECK (confidence_level IN ('low', 'medium', 'high')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 3. Learning Resources Table
CREATE TABLE IF NOT EXISTS learning_resources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cycle_id INTEGER REFERENCES validation_cycles(id) ON DELETE SET NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'video' CHECK (type IN ('video', 'article', 'interactive_practice', 'documentation', 'repo')),
  estimated_minutes INTEGER NOT NULL DEFAULT 15,
  completed INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 4. Company Research Notes (Source-Backed)
CREATE TABLE IF NOT EXISTS company_research_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company TEXT NOT NULL,
  target_role TEXT NOT NULL,
  source_url TEXT,
  date_checked TEXT NOT NULL DEFAULT (datetime('now')),
  cgpa_eligibility_notes TEXT,
  batch_eligibility TEXT,
  confidence TEXT NOT NULL DEFAULT 'medium' CHECK (confidence IN ('low', 'medium', 'high')),
  application_status TEXT NOT NULL DEFAULT 'researching' CHECK (application_status IN ('researching', 'applied', 'test', 'interview', 'offer', 'rejected', 'archived')),
  source_verified INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 5. Weekly Reviews Table (With Exam/Backlog Load Throttling)
CREATE TABLE IF NOT EXISTS weekly_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  week_start TEXT NOT NULL,
  week_end TEXT NOT NULL,
  is_exam_week INTEGER NOT NULL DEFAULT 0,
  is_backlog_focus_week INTEGER NOT NULL DEFAULT 0,
  track_1_id INTEGER REFERENCES career_tracks(id) ON DELETE SET NULL,
  track_1_outcome TEXT,
  track_2_id INTEGER REFERENCES career_tracks(id) ON DELETE SET NULL,
  track_2_outcome TEXT,
  track_3_id INTEGER REFERENCES career_tracks(id) ON DELETE SET NULL,
  track_3_outcome TEXT,
  hours_planned REAL DEFAULT 0,
  hours_logged REAL DEFAULT 0,
  adjustment_notes TEXT,
  reflection TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 6. Add evidence and verification metadata columns to achievements if not already present
-- SQLite 3.35.0+ supports ALTER TABLE ADD COLUMN
ALTER TABLE achievements ADD COLUMN evidence_state TEXT NOT NULL DEFAULT 'unverified';
ALTER TABLE achievements ADD COLUMN verified_by_user INTEGER NOT NULL DEFAULT 0;
ALTER TABLE achievements ADD COLUMN github_repo_url TEXT;
ALTER TABLE achievements ADD COLUMN included_in_resume INTEGER NOT NULL DEFAULT 1;
ALTER TABLE achievements ADD COLUMN included_in_ai INTEGER NOT NULL DEFAULT 1;

-- 7. Add academic verification columns to career_profile
ALTER TABLE career_profile ADD COLUMN college TEXT DEFAULT 'CMR Institute of Technology, Bengaluru (VTU-affiliated)';
ALTER TABLE career_profile ADD COLUMN branch TEXT DEFAULT 'Artificial Intelligence and Data Science (A.I.D.S.)';
ALTER TABLE career_profile ADD COLUMN grad_year INTEGER DEFAULT 2028;
ALTER TABLE career_profile ADD COLUMN sgpas_json TEXT DEFAULT '[]';
ALTER TABLE career_profile ADD COLUMN backlogs_count INTEGER DEFAULT 1;
ALTER TABLE career_profile ADD COLUMN directions_json TEXT DEFAULT '[]';
ALTER TABLE career_profile ADD COLUMN weekday_hours REAL DEFAULT 4.0;
ALTER TABLE career_profile ADD COLUMN weekend_hours REAL DEFAULT 4.0;
ALTER TABLE career_profile ADD COLUMN learning_style TEXT DEFAULT 'Short English videos and build-first practice';
ALTER TABLE career_profile ADD COLUMN evidence_status TEXT DEFAULT 'unverified';
