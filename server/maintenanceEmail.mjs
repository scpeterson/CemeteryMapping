import {readFileSync,statSync} from 'node:fs';
const mailbox=/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/u;
export function loadMaintenanceEmailConfig(env=process.env,environment='dev') {
 if(env.MAINTENANCE_EMAIL_ENABLED!=='true')return {enabled:false};
 const accountId=env.MAINTENANCE_EMAIL_ACCOUNT_ID,from=env.MAINTENANCE_EMAIL_FROM;
 const path=env.MAINTENANCE_EMAIL_TOKEN_FILE;
 if(!/^[a-f0-9]{32}$/u.test(accountId??'')||!mailbox.test(from??''))throw new Error('Maintenance email requires a Cloudflare account ID and sender.');
 let token;
 if(path){
  if(!path.startsWith('/')||(statSync(path).mode&0o077)!==0)throw new Error('Maintenance email token file must use an absolute private (0600) path.');
  token=readFileSync(path,'utf8').trim();
 }else token=env.MAINTENANCE_EMAIL_API_TOKEN;
 if(!/^[A-Za-z0-9_-]{20,256}$/u.test(token??''))throw new Error('Maintenance email requires a valid server-side token or private token file.');
 const allowedRecipients=(env.MAINTENANCE_EMAIL_ALLOWED_RECIPIENTS??'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);
 if(allowedRecipients.some(x=>!mailbox.test(x))||environment!=='prod'&&!allowedRecipients.length)throw new Error('Non-production maintenance email requires an explicit recipient allowlist.');
 return {enabled:true,accountId,from,token,environment,allowedRecipients};
}
const escape=s=>s.replace(/[&<>"']/gu,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function maintenanceEmailContent(window,environment) {
 const date=x=>new Intl.DateTimeFormat('en-US',{dateStyle:'full',timeStyle:'long',timeZone:window.timeZone}).format(new Date(x));
 const text=`${window.status==='cancelled'?'CANCELLED: ':''}${window.title}\n\nPurpose: ${window.purpose}\n\nStart: ${date(window.startsAt)}\nEnd: ${date(window.endsAt)}\nTime zone: ${window.timeZone}\n\n${window.status==='cancelled'?'This maintenance window has been cancelled.':'The application may be unavailable during this maintenance window.'}`;
 return {subject:`[CemeteryMapping ${environment.toUpperCase()}] ${window.status==='cancelled'?'Cancelled: ':'Maintenance: '}${window.title}`,text,html:`<pre>${escape(text)}</pre>`};
}
export async function sendMaintenanceEmail(config,email,window,{fetchImpl=fetch}={}) {
 if(!config?.enabled)return {status:'failed',errorCode:'email_disabled'};
 if(!mailbox.test(email))return {status:'failed',errorCode:'invalid_email'};
 if(config.allowedRecipients.length&&!config.allowedRecipients.includes(email))return {status:'skipped',errorCode:'test_allowlist'};
 try {
  const response=await fetchImpl(`https://api.cloudflare.com/client/v4/accounts/${config.accountId}/email/sending/send`,{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{Authorization:`Bearer ${config.token}`,'Content-Type':'application/json'},body:JSON.stringify({from:config.from,to:email,...maintenanceEmailContent(window,config.environment)})});
  if(!response.ok)return {status:response.status<500?'failed':'unknown',errorCode:`provider_${response.status}`};
  const data=await response.json();const result=data?.result;
  if(data?.success!==true||!Array.isArray(data.errors)||data.errors.length||!result)return {status:'unknown',errorCode:'invalid_provider_response'};
  if(result.permanent_bounces?.includes(email)||result.suppressed_recipients?.includes(email))return {status:'failed',errorCode:'recipient_rejected'};
  if(!result.delivered?.includes(email)&&!result.queued?.includes(email))return {status:'unknown',errorCode:'missing_recipient_status'};
  return {status:'accepted',messageId:typeof result.message_id==='string'?result.message_id:null};
 }catch{return {status:'unknown',errorCode:'delivery_unconfirmed'};}
}
export async function processMaintenanceNotifications(pool,config,{send=sendMaintenanceEmail,limit=25,shouldStop=()=>false}={}) {
 if(!config?.enabled)return;
 const db=await pool.connect();let locked=false;
 try {
  locked=(await db.query('SELECT pg_try_advisory_lock(529,1) locked')).rows[0].locked;if(!locked)return;
  // The previous process may have sent before losing its receipt. Never replay it blindly.
  await db.query("UPDATE maintenance_notification_deliveries SET status='unknown',error_code='interrupted_delivery',completed_at=now() WHERE status='sending'");
  for(let i=0;i<limit&&!shouldStop();i++){
   const job=(await db.query(`SELECT d.id,d.email,b.window_id,b.snapshot,b.revision,w.revision current_revision,w.status current_status,w.ends_at
    FROM maintenance_notification_deliveries d JOIN maintenance_notification_batches b ON b.id=d.batch_id JOIN system_maintenance_windows w ON w.id=b.window_id
    WHERE d.status='pending' ORDER BY b.created_at,d.id LIMIT 1`)).rows[0];if(!job)break;
   await db.query('SELECT pg_advisory_lock(hashtextextended($1,529))',[job.window_id]);
   try {
   const current=(await db.query('SELECT revision,status,ends_at FROM system_maintenance_windows WHERE id=$1',[job.window_id])).rows[0];
   const active=(await db.query('SELECT EXISTS(SELECT 1 FROM app_users WHERE is_active AND lower(trim(email))=$1) active',[job.email])).rows[0].active;
   if(!active||job.revision!==current.revision||current.status==='draft'||current.status==='scheduled'&&new Date(current.ends_at)<=new Date()){
    await db.query("UPDATE maintenance_notification_deliveries SET status='skipped',error_code='inactive_or_superseded',completed_at=now() WHERE id=$1",[job.id]);continue;
   }
   await db.query("UPDATE maintenance_notification_deliveries SET status='sending',attempted_at=now() WHERE id=$1",[job.id]);
   const outcome=await send(config,job.email,job.snapshot);
   await db.query('UPDATE maintenance_notification_deliveries SET status=$2,message_id=$3,error_code=$4,completed_at=now() WHERE id=$1',[job.id,outcome.status,outcome.messageId??null,outcome.errorCode??null]);
   }finally{await db.query('SELECT pg_advisory_unlock(hashtextextended($1,529))',[job.window_id]);}
  }
 }finally{try{if(locked)await db.query('SELECT pg_advisory_unlock(529,1)');}finally{db.release();}}
}
export function startMaintenanceNotificationWorker(pool,config){
 if(!config?.enabled)return async()=>{};
 let active;let stopped=false;const tick=()=>{if(!active)active=processMaintenanceNotifications(pool,config,{shouldStop:()=>stopped}).catch(()=>console.error('Maintenance email queue could not be processed.')).finally(()=>{active=undefined;});};
 tick();const timer=setInterval(tick,5000);timer.unref();return async()=>{stopped=true;clearInterval(timer);await active;};
}
