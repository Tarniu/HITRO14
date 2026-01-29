-- Migration: Create dayplan_presets table
BEGIN;

CREATE TABLE IF NOT EXISTS dayplan_presets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  scene_types jsonb NOT NULL,
  default_values jsonb NOT NULL,
  cameras jsonb,
  timeline_template jsonb,
  people_bucket_default integer,
  is_active boolean DEFAULT true,
  created_by text DEFAULT 'system',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Seed default presets
INSERT INTO dayplan_presets (key, name, description, scene_types, default_values, cameras, timeline_template, people_bucket_default)
VALUES
('podcast-2p','Podcast 2P','2 uczestników (Host + Guest) — static podcast setup', '["PODCAST"]', '{"participants":[{"name":"Host","role":"HOST","isOnCamera":true},{"name":"Guest","role":"GUEST","isOnCamera":true}],"coveragePreference":"balanced","estimatedPeopleOnSet":8,"preferredCameraCount":2}', '{"budget":1,"recommended":2,"premium":3}', '[{"label":"Call/Briefing","durationMin":10},{"label":"Setup A (podcast rig)","durationMin":45},{"label":"Sound check + framing","durationMin":15},{"label":"Recording block","durationMin":75},{"label":"Safety pickup / extra takes","durationMin":15},{"label":"Data backup + wrap","durationMin":25}]', 10)
ON CONFLICT (key) DO NOTHING;

INSERT INTO dayplan_presets (key, name, description, scene_types, default_values, cameras, timeline_template, people_bucket_default)
VALUES
('podcast-3p','Podcast 3P','3 uczestników (Host + 2 Guests)', '["PODCAST"]', '{"participants":[{"name":"Host","role":"HOST","isOnCamera":true},{"name":"Guest 1","role":"GUEST","isOnCamera":true},{"name":"Guest 2","role":"GUEST","isOnCamera":true}],"coveragePreference":"balanced","estimatedPeopleOnSet":12,"preferredCameraCount":3}', '{"budget":2,"recommended":3,"premium":4}', '[{"label":"Call/Briefing","durationMin":15},{"label":"Setup A (podcast 3P)","durationMin":60},{"label":"Sound check + framing","durationMin":20},{"label":"Recording block","durationMin":90},{"label":"Pickups","durationMin":20},{"label":"Backup + wrap","durationMin":30}]', 12)
ON CONFLICT (key) DO NOTHING;

INSERT INTO dayplan_presets (key, name, description, scene_types, default_values, cameras, timeline_template, people_bucket_default)
VALUES
('solo-qa','Solo Q&A','Single talent, direct-to-camera Q&A', '["SOLO_QA"]', '{"participants":[{"name":"Talent","role":"TALENT","isOnCamera":true}],"coveragePreference":"balanced","estimatedPeopleOnSet":6,"preferredCameraCount":1}', '{"budget":1,"recommended":1,"premium":2}', '[{"label":"Quick briefing","durationMin":10},{"label":"Setup A (1p)","durationMin":35},{"label":"Sound + framing","durationMin":10},{"label":"Recording block","durationMin":45},{"label":"Pickups","durationMin":10},{"label":"Backup + wrap","durationMin":15}]', 6)
ON CONFLICT (key) DO NOTHING;

INSERT INTO dayplan_presets (key, name, description, scene_types, default_values, cameras, timeline_template, people_bucket_default)
VALUES
('2podcast+2qa','2x Podcast + 2x Solo Q&A (same location)','Multi-segment day with priority ordering', '["SOLO_QA","SOLO_QA","PODCAST","PODCAST"]', '{"participants":[{"name":"Host A","role":"HOST","isOnCamera":true},{"name":"Guest A","role":"GUEST","isOnCamera":true},{"name":"Talent 1","role":"TALENT","isOnCamera":true},{"name":"Talent 2","role":"TALENT","isOnCamera":true}],"coveragePreference":"balanced","estimatedPeopleOnSet":12,"preferredCameraCount":2}', '{"budget":1,"recommended":2,"premium":3}', '[]', 12)
ON CONFLICT (key) DO NOTHING;

COMMIT;
