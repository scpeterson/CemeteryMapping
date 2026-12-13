--liquibase formatted sql

--changeset cemeterymapping:529-system-maintenance-windows splitStatements:false
CREATE TABLE system_maintenance_windows (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title varchar(160) NOT NULL CHECK (length(trim(title))>0),
 purpose varchar(4000) NOT NULL CHECK (length(trim(purpose))>0),
 starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
 time_zone varchar(100) NOT NULL,
 status varchar(20) NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','scheduled','cancelled')),
 revision integer NOT NULL DEFAULT 1 CHECK(revision>0),
 created_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
 updated_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 CHECK(ends_at>starts_at)
);
CREATE INDEX system_maintenance_notice_idx ON system_maintenance_windows(ends_at,starts_at) WHERE status='scheduled';
CREATE TRIGGER audit_system_maintenance_windows AFTER INSERT OR UPDATE OR DELETE ON system_maintenance_windows FOR EACH ROW EXECUTE FUNCTION audit_record_change('id');
CREATE TABLE maintenance_notification_batches (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 window_id uuid NOT NULL REFERENCES system_maintenance_windows(id),
 revision integer NOT NULL, snapshot jsonb NOT NULL,
 requested_by uuid REFERENCES app_users(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(window_id,revision)
);
CREATE TRIGGER audit_maintenance_notification_batches AFTER INSERT ON maintenance_notification_batches FOR EACH ROW EXECUTE FUNCTION audit_record_change('id');
CREATE TABLE maintenance_notification_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 batch_id uuid NOT NULL REFERENCES maintenance_notification_batches(id),
 email varchar(320) NOT NULL,
 status varchar(20) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','accepted','failed','unknown','skipped')),
 message_id text, error_code varchar(100), attempted_at timestamptz, completed_at timestamptz,
 UNIQUE(batch_id,email)
);
CREATE TRIGGER audit_maintenance_notification_deliveries AFTER INSERT OR UPDATE ON maintenance_notification_deliveries FOR EACH ROW EXECUTE FUNCTION audit_record_change('id');
CREATE INDEX maintenance_notification_pending_idx ON maintenance_notification_deliveries(status) WHERE status IN ('pending','sending');
DO $$ BEGIN IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='cemetery_api') THEN
 GRANT SELECT,INSERT,UPDATE ON system_maintenance_windows,maintenance_notification_batches,maintenance_notification_deliveries TO cemetery_api;
END IF; END $$;
--rollback DROP TABLE maintenance_notification_deliveries;
--rollback DROP TABLE maintenance_notification_batches;
--rollback DROP TABLE system_maintenance_windows;
