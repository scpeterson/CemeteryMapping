--liquibase formatted sql

--changeset cemeterymapping:527-cemetery-rules splitStatements:false
CREATE TABLE cemetery_rules (
 cemetery_id uuid PRIMARY KEY REFERENCES cemeteries(id),
 source_title text NOT NULL CHECK (length(btrim(source_title)) BETWEEN 1 AND 500),
 source_url text NOT NULL DEFAULT '' CHECK (source_url = '' OR (length(source_url) <= 2000 AND source_url ~ '^https://[^[:space:]]+$')),
 effective_date date NOT NULL,
 summary text NOT NULL CHECK (length(btrim(summary)) BETWEEN 1 AND 60000),
 revision bigint NOT NULL DEFAULT 1,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE cemetery_rules_history (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 cemetery_id uuid NOT NULL REFERENCES cemeteries(id),
 actor_id uuid NOT NULL REFERENCES app_users(id),
 reason text NOT NULL,
 before_value jsonb,
 after_value jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE FUNCTION save_cemetery_rules(p_actor uuid,p_cemetery uuid,p_expected bigint,p_source text,p_url text,p_date date,p_summary text,p_reason text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public,pg_temp AS $$
DECLARE actor app_users; previous jsonb; saved jsonb; old_revision bigint;
BEGIN
 IF current_setting('transaction_isolation') <> 'read committed' THEN
 RAISE EXCEPTION 'Reload rules and retry' USING ERRCODE='40001'; END IF;
 SELECT * INTO actor FROM app_users WHERE id=p_actor AND is_active FOR SHARE;
 IF NOT FOUND OR (actor.role_name <> 'admin' AND NOT EXISTS (
 SELECT 1 FROM app_user_cemetery_access a WHERE a.app_user_id=p_actor AND a.cemetery_id=p_cemetery
 AND a.can_edit AND a.role_name='cemetery-admin' FOR SHARE)) THEN
 RAISE EXCEPTION 'Rules permission denied' USING ERRCODE='42501'; END IF;
 PERFORM 1 FROM cemeteries WHERE id=p_cemetery AND deleted_at IS NULL FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Cemetery not found' USING ERRCODE='22023'; END IF;
 SELECT to_jsonb(r),revision INTO previous,old_revision FROM cemetery_rules r WHERE cemetery_id=p_cemetery;
 IF p_expected IS DISTINCT FROM coalesce(old_revision,0) THEN
 RAISE EXCEPTION 'Rules changed. Reload before saving.' USING ERRCODE='40001'; END IF;
 IF p_reason IS NULL OR length(btrim(p_reason)) NOT BETWEEN 1 AND 500 THEN
 RAISE EXCEPTION 'A change reason is required' USING ERRCODE='22023'; END IF;
 INSERT INTO cemetery_rules AS r(cemetery_id,source_title,source_url,effective_date,summary,revision)
 VALUES(p_cemetery,btrim(p_source),btrim(p_url),p_date,btrim(p_summary),coalesce(old_revision,0)+1)
 ON CONFLICT(cemetery_id) DO UPDATE SET source_title=excluded.source_title,source_url=excluded.source_url,
 effective_date=excluded.effective_date,summary=excluded.summary,revision=excluded.revision,updated_at=clock_timestamp()
 RETURNING to_jsonb(r) INTO saved;
 INSERT INTO cemetery_rules_history(cemetery_id,actor_id,reason,before_value,after_value) VALUES(p_cemetery,p_actor,btrim(p_reason),previous,saved);
 RETURN saved;
END $$;
REVOKE ALL ON FUNCTION save_cemetery_rules(uuid,uuid,bigint,text,text,date,text,text) FROM PUBLIC;
DO $$ BEGIN IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='cemetery_api') THEN
 GRANT SELECT ON cemetery_rules TO cemetery_api;
 GRANT EXECUTE ON FUNCTION save_cemetery_rules(uuid,uuid,bigint,text,text,date,text,text) TO cemetery_api;
END IF; END $$;
INSERT INTO cemetery_rules(cemetery_id,source_title,effective_date,summary)
SELECT id,'Exhibit B','2025-10-20',$rules$A. Plot purchase and burial rights
A deed conveys burial rights. Trinity retains ownership of the land. The deed may contain additional conditions.
Each plot permits up to two sets of ashes, or one casket plus up to one set of ashes.
Only current and former voting members of Trinity may purchase deeds.
Grantees may use burial rights for themselves or for a spouse, child, other legal dependent, or parent.
Inheritance, assignment, sale, or other transfer requires Trinity’s express written authorization.
A valid deed requires full payment and signatures from the grantee and two Congregation Council officers.
The plot price is $1,000.
Exceptions require Congregation Council approval, Pastor approval, and written documentation.

B. Interment rules and fees
Caskets require grave vaults, and cremation urns require urn vaults. Ashes may also be buried directly or spread on the plot.
Trinity designates the approved contractor for grave opening, closing, repair, maintenance, and related services.
Trinity negotiates and establishes the contractor’s fees.
At burial, the grantee or their representative pays the contractor’s current scheduled charges and pays Trinity $150 for ashes or $300 for a casket.

C. Monuments and markers
Install a permanent marker as soon as practical and within nine months of burial. After that, Trinity may install a temporary or permanent marker of its choice without notice.
Sections A–E permit upright headstones or flush markers.
Sections F and G permit flush markers only.
Headstones and flush markers must be granite or bronze and supported by a cement base of appropriate depth.
Flush markers may project at most ½ inch above the surrounding ground.
A single plot permits one headstone up to 36 × 36 × 16 inches (width × height × depth). A double plot or two contiguous immediate-family plots permit one single-size headstone per plot or one shared headstone up to 50 × 36 × 16 inches.
A single plot permits one flush marker up to 28 × 18 inches (width × depth), or 28 × 34 inches for two sets of ashes. A double plot or two contiguous immediate-family plots permit one single-size flush marker per plot or one shared marker up to 54 × 18 inches. A U.S. military veteran’s grave may also have one flush foot marker up to 24 × 12 inches.
Place headstones and flush markers toward the west side of the plot. Place a veteran’s foot marker toward the east side.
Trinity may remove a nonconforming marker installed on or after October 20, 2025, without notice.

D. Care and maintenance
Trinity cuts the grass at reasonable intervals during the growing season and removes debris.
Maintenance, repair, and replacement of markers and items placed on plots are outside Trinity’s responsibilities.
Trinity assumes no responsibility for damage, loss, or theft of items placed on graves.

E. Flowers and decorations
Natural flowers are allowed April 1 through October 31.
Potted plants are allowed for Easter, Mother’s Day, Father’s Day, Memorial Day, Veterans Day, Thanksgiving, and Christmas. Remove them one week after the holiday.
Natural or artificial wreaths are allowed from November 1 through the end of February.
Small U.S. flags are allowed on veterans’ graves for one week before and after Memorial Day, Independence Day, and Veterans Day.
Prohibited items include artificial flowers, trees, shrubs, other plantings, rocks, gravel, wood chips, mulch, fencing, shepherd’s hooks, vases, shells, toys, metal or plastic decorations, chairs, glass, crockery, wood or iron objects, and similar items that interfere with care. Changes to plot grade are prohibited.
Trinity may remove unsightly, obstructive, or inappropriate items at its discretion without notice.

F. Failure to use a plot
A deed becomes void if the plot has not been claimed and used within three years after the grantee’s death.
If Trinity determines that the plot cannot be used, Trinity substitutes an unsold plot of similar dimensions in the same section. If none is available or the grantee refuses it, the remedy is a refund of the original purchase price without interest.
If no burial occurs within 50 years of deed issuance, Trinity may repossess burial rights without compensation. Trinity must send written notice to the last known address and allow 60 days to respond. Before repossession, a responding grantee may request one written extension of up to 20 years.$rules$
FROM cemeteries WHERE facility_id='1' AND deleted_at IS NULL;

--rollback DROP FUNCTION save_cemetery_rules(uuid,uuid,bigint,text,text,date,text,text);
--rollback DROP TABLE cemetery_rules_history;
--rollback DROP TABLE cemetery_rules;
