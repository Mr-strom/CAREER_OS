-- CareerOS Offline-First Desktop Schema Migration 003: Runtime Integrity & Profile Verification
-- Adds missing verified_items_json column to career_profile if not present

ALTER TABLE career_profile ADD COLUMN verified_items_json TEXT DEFAULT '[]';
