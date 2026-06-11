-- Seed data for development
-- Note: Replace USER_ID with your actual auth.users id after signing up
-- Or run via Supabase SQL editor after creating a test user

-- Example offer and lead are inserted via app seed script instead,
-- since they require a valid user_id from auth.users.

-- This migration adds helpful comments only.
COMMENT ON TABLE offers IS 'User-defined offers for cold email generation';
COMMENT ON TABLE leads IS 'Lead records - LinkedIn URL is identifier only, no scraping';
COMMENT ON TABLE research_items IS 'Source-backed claims used in email personalization';
