CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- One table, multiple possible rows per player_id:
-- - user_id IS NULL: seeded system row from JSON + LLM description
-- - user_id IS NOT NULL: user-edited stats + user-written description (scoped by user_id)
CREATE TABLE IF NOT EXISTS players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id TEXT NOT NULL,
  user_id TEXT NULL,
  player_name TEXT NOT NULL,
  position TEXT NULL,
  description TEXT NULL,
  hits INT NULL,
  home_run INT NULL,
  stats JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Useful indexes for ordering. (We typically query system+user via a join, but keep this lean.)
CREATE INDEX IF NOT EXISTS idx_players_system_hits ON players (hits) WHERE user_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_players_system_home_run ON players (home_run) WHERE user_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_players_user_lookup ON players (player_id, user_id) WHERE user_id IS NOT NULL;

-- Enforce "one system row per player_id" and "one user row per (player_id,user_id)".
CREATE UNIQUE INDEX IF NOT EXISTS uq_players_system ON players (player_id) WHERE user_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_players_user ON players (player_id, user_id) WHERE user_id IS NOT NULL;

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_players_updated_at ON players;
CREATE TRIGGER trg_players_updated_at
BEFORE UPDATE ON players
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

