--liquibase formatted sql

--changeset cemeterymapping:528-cloudflare-access-sync splitStatements:false
-- One durable, coalescing outbox: no Cloudflare call occurs inside user approval.
CREATE TABLE cloudflare_access_sync (
  id integer PRIMARY KEY CHECK (id = 1),
  revision bigint NOT NULL DEFAULT 1,
  synced_revision bigint NOT NULL DEFAULT 0,
  target text,
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  last_attempt_at timestamptz,
  synced_at timestamptz,
  next_attempt_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO cloudflare_access_sync (id) VALUES (1);
CREATE FUNCTION queue_cloudflare_access_sync() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  UPDATE cloudflare_access_sync SET revision = revision + 1, attempts = 0,
    last_error = NULL, next_attempt_at = now() WHERE id = 1;
  RETURN NULL;
END $$;
CREATE TRIGGER queue_cloudflare_access_sync_insert_delete
AFTER INSERT OR DELETE ON app_users FOR EACH STATEMENT
EXECUTE FUNCTION queue_cloudflare_access_sync();
CREATE TRIGGER queue_cloudflare_access_sync_update
AFTER UPDATE ON app_users FOR EACH ROW
WHEN (OLD.email IS DISTINCT FROM NEW.email OR OLD.is_active IS DISTINCT FROM NEW.is_active)
EXECUTE FUNCTION queue_cloudflare_access_sync();
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'cemetery_api') THEN
    GRANT SELECT, UPDATE ON cloudflare_access_sync TO cemetery_api;
  END IF;
END $$;

--rollback DROP TRIGGER queue_cloudflare_access_sync_update ON app_users;
--rollback DROP TRIGGER queue_cloudflare_access_sync_insert_delete ON app_users;
--rollback DROP FUNCTION queue_cloudflare_access_sync();
--rollback DROP TABLE cloudflare_access_sync;
