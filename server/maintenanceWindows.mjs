import {BadRequestError,ConflictError} from './requestValidation.mjs';
import {requiredText} from './inputValidation.mjs';
import {validateExpectedVersion,assertRecordVersion} from './recordVersions.mjs';
import {withAuditContext} from './auditContext.mjs';

export function validateMaintenanceWindow(input, {editing=false, now=Date.now()}={}) {
 const title=requiredText(input?.title,'Title',160),purpose=requiredText(input?.purpose,'Purpose',4000);
 if(/[\r\n]/u.test(title))throw new BadRequestError('Title must be one line.');
 const timeZone=requiredText(input?.timeZone,'Time zone',100);
 try {new Intl.DateTimeFormat('en',{timeZone}).format();}catch{throw new BadRequestError('Choose a valid time zone.');}
 const instant=(value,label)=>{
  if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?(?:Z|[+-]\d\d:\d\d)$/u.test(value)||!Number.isFinite(Date.parse(value)))throw new BadRequestError(`${label} must include a valid date, time and UTC offset.`);
  const [year,month,day]=value.slice(0,10).split('-').map(Number);
  const calendar=new Date(Date.UTC(year,month-1,day));
  if(calendar.getUTCFullYear()!==year||calendar.getUTCMonth()!==month-1||calendar.getUTCDate()!==day)throw new BadRequestError(`${label} has an invalid calendar date.`);
  return new Date(value).toISOString();
 };
 const startsAt=instant(input?.startsAt,'Start'),endsAt=instant(input?.endsAt,'End');
 if(endsAt<=startsAt)throw new BadRequestError('End must be after start.');
 if(!['draft','scheduled','cancelled'].includes(input?.status))throw new BadRequestError('Choose draft, scheduled or cancelled.');
 if(input.status==='scheduled'&&Date.parse(endsAt)<=now)throw new BadRequestError('A scheduled window must end in the future.');
 if(!editing&&input.status==='cancelled')throw new BadRequestError('Create a draft or scheduled window first.');
 return {title,purpose,timeZone,startsAt,endsAt,status:input.status,...(editing?{expectedVersion:validateExpectedVersion(input.expectedVersion)}:{})};
}
export const windowColumns=`w.id::text,w.title,w.purpose,w.starts_at AS "startsAt",w.ends_at AS "endsAt",w.time_zone AS "timeZone",w.status,w.revision,w.xmin::text AS version`;
export async function listMaintenanceWindows(pool,{publicNotice=false}={}) {
 if(publicNotice)return (await pool.query(`SELECT ${windowColumns} FROM system_maintenance_windows w WHERE w.status='scheduled' AND w.ends_at>now() ORDER BY w.starts_at,w.id`)).rows;
 return (await pool.query(`SELECT ${windowColumns},coalesce((SELECT jsonb_agg(x ORDER BY x.created_at DESC) FROM (SELECT b.id,b.revision,b.created_at,
  (SELECT jsonb_object_agg(status,n) FROM (SELECT d.status,count(*)::int n FROM maintenance_notification_deliveries d WHERE d.batch_id=b.id GROUP BY d.status) counts) AS counts
  FROM maintenance_notification_batches b WHERE b.window_id=w.id) x),'[]') AS notifications
  FROM system_maintenance_windows w ORDER BY w.starts_at DESC,w.id LIMIT 100`)).rows;
}
export async function saveMaintenanceWindow(pool,id,input,user) {
 return withAuditContext(pool,{actorUser:user,reason:'System maintenance window '+(id?'updated':'created')},async client=>{
  if(id){
   await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,529))',[id]);
   const existing=(await client.query('SELECT xmin::text version FROM system_maintenance_windows WHERE id=$1 FOR UPDATE',[id])).rows[0];
   if(!existing)return undefined;assertRecordVersion(existing.version,input.expectedVersion);
   await client.query(`UPDATE system_maintenance_windows SET title=$2,purpose=$3,starts_at=$4,ends_at=$5,time_zone=$6,status=$7,revision=revision+1,updated_by=$8,updated_at=clock_timestamp() WHERE id=$1`,[id,input.title,input.purpose,input.startsAt,input.endsAt,input.timeZone,input.status,user.id??null]);
  }else id=(await client.query(`INSERT INTO system_maintenance_windows(title,purpose,starts_at,ends_at,time_zone,status,created_by,updated_by) VALUES($1,$2,$3,$4,$5,$6,$7,$7) RETURNING id`,[input.title,input.purpose,input.startsAt,input.endsAt,input.timeZone,input.status,user.id??null])).rows[0].id;
  return (await client.query(`SELECT ${windowColumns} FROM system_maintenance_windows w WHERE w.id=$1`,[id])).rows[0];
 });
}
export async function queueMaintenanceNotification(pool,id,expectedVersion,user) {
 return withAuditContext(pool,{actorUser:user,reason:'Send system maintenance notification'},async client=>{
  await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,529))',[id]);
  const w=(await client.query(`SELECT ${windowColumns} FROM system_maintenance_windows w WHERE id=$1 FOR UPDATE`,[id])).rows[0];
  if(!w)return undefined;assertRecordVersion(w.version,expectedVersion);
  if(w.status==='draft')throw new BadRequestError('Schedule the window before notifying users.');
  if(w.status==='scheduled'&&new Date(w.endsAt)<=new Date())throw new BadRequestError('This window has ended.');
  const batch=(await client.query(`INSERT INTO maintenance_notification_batches(window_id,revision,snapshot,requested_by) VALUES($1,$2,$3,$4) ON CONFLICT(window_id,revision) DO NOTHING RETURNING id`,[id,w.revision,JSON.stringify(w),user.id??null])).rows[0];
  if(!batch)return {id:(await client.query('SELECT id FROM maintenance_notification_batches WHERE window_id=$1 AND revision=$2',[id,w.revision])).rows[0].id,replayed:true};
  await client.query(`INSERT INTO maintenance_notification_deliveries(batch_id,email) SELECT $1,lower(trim(email)) FROM app_users WHERE is_active AND trim(email)<>'' GROUP BY lower(trim(email))`,[batch.id]);
  return {...batch,replayed:false};
 });
}
export async function retryMaintenanceNotification(pool,batchId,user) {
 return withAuditContext(pool,{actorUser:user,reason:'Retry rejected maintenance email'},async client=>{
  const batch=(await client.query(`SELECT b.id FROM maintenance_notification_batches b JOIN system_maintenance_windows w ON w.id=b.window_id WHERE b.id=$1 AND b.revision=w.revision AND (w.status='cancelled' OR (w.status='scheduled' AND w.ends_at>now())) FOR UPDATE OF b,w`,[batchId])).rows[0];
  if(!batch)throw new ConflictError('This notice is no longer current. Reload the window.');
  return {retried:(await client.query(`UPDATE maintenance_notification_deliveries SET status='pending',error_code=NULL,attempted_at=NULL,completed_at=NULL WHERE batch_id=$1 AND status='failed' RETURNING id`,[batchId])).rowCount};
 });
}
