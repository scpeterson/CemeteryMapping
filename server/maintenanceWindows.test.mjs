import assert from 'node:assert/strict';
import test from 'node:test';
import {mkdtempSync,writeFileSync,chmodSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateMaintenanceWindow} from './maintenanceWindows.mjs';
import {loadMaintenanceEmailConfig,maintenanceEmailContent,sendMaintenanceEmail} from './maintenanceEmail.mjs';
import {createApp} from './index.mjs';
const input={title:'Database maintenance',purpose:'Apply updates and verify backups.',timeZone:'America/New_York',startsAt:'2030-01-02T09:00:00-05:00',endsAt:'2030-01-02T10:00:00-05:00',status:'scheduled'};
test('maintenance scheduling validates calendar, offset, zone, ordering and stale edit tokens',()=>{
 assert.equal(validateMaintenanceWindow(input).startsAt,'2030-01-02T14:00:00.000Z');
 for(const patch of [{timeZone:'Nowhere/Unknown'},{startsAt:'2030-01-02T09:00'},{startsAt:'2030-02-30T09:00:00Z'},{endsAt:input.startsAt},{status:'published'},{purpose:' '},{title:'x'.repeat(161)},{title:'Unsafe\nsubject'}])assert.throws(()=>validateMaintenanceWindow({...input,...patch}));
 assert.throws(()=>validateMaintenanceWindow(input,{editing:true}),/version/i);
 assert.throws(()=>validateMaintenanceWindow({...input,status:'cancelled'}),/first/);
 assert.throws(()=>validateMaintenanceWindow(input,{now:Date.parse('2031-01-01')}),/future/);
});
test('email configuration is opt-in, private, and requires test recipient restriction',()=>{
 assert.deepEqual(loadMaintenanceEmailConfig({}),{enabled:false});
 const dir=mkdtempSync(join(tmpdir(),'maintenance-email-'));const path=join(dir,'token');writeFileSync(path,'x'.repeat(40),{mode:0o600});
 try{const env={MAINTENANCE_EMAIL_ENABLED:'true',MAINTENANCE_EMAIL_ACCOUNT_ID:'a'.repeat(32),MAINTENANCE_EMAIL_FROM:'test@alerts.example.org',MAINTENANCE_EMAIL_TOKEN_FILE:path};
  assert.throws(()=>loadMaintenanceEmailConfig(env,'test'),/allowlist/);
  assert.equal(loadMaintenanceEmailConfig({...env,MAINTENANCE_EMAIL_ALLOWED_RECIPIENTS:'one@example.org'},'test').enabled,true);
  chmodSync(path,0o644);assert.throws(()=>loadMaintenanceEmailConfig(env,'prod'),/private/);
 }finally{rmSync(dir,{recursive:true});}
});
test('email is private per recipient, escaped, environment-labelled and distinguishes acceptance from uncertainty',async()=>{
 const config={enabled:true,accountId:'a'.repeat(32),token:'secret',from:'alerts@example.org',environment:'test',allowedRecipients:['one@example.org']};
 const w={...input,title:'Update <servers>',startsAt:'2030-01-02T14:00:00Z',endsAt:'2030-01-02T15:00:00Z'};
 assert.match(maintenanceEmailContent(w,'test').html,/&lt;servers&gt;/);assert.match(maintenanceEmailContent({...w,status:'cancelled'},'test').subject,/Cancelled/);
 let calls=0;const fetchImpl=async(url,init)=>{calls++;assert.match(url,/api.cloudflare.com\/client\/v4\/accounts\/.*\/email\/sending\/send$/);assert.equal(init.redirect,'error');const payload=JSON.parse(init.body);assert.equal(payload.to,'one@example.org');assert.equal(payload.cc,undefined);assert.match(payload.subject,/TEST/);return {ok:true,json:async()=>({success:true,errors:[],result:{queued:['one@example.org'],message_id:'message'}})};};
 assert.deepEqual(await sendMaintenanceEmail(config,'one@example.org',w,{fetchImpl}),{status:'accepted',messageId:'message'});
 assert.equal((await sendMaintenanceEmail(config,'two@example.org',w,{fetchImpl})).status,'skipped');assert.equal(calls,1);
 assert.equal((await sendMaintenanceEmail(config,'one@example.org',w,{fetchImpl:async()=>{throw new Error('token must not leak');}})).status,'unknown');
 assert.equal((await sendMaintenanceEmail(config,'one@example.org',w,{fetchImpl:async()=>({ok:false,status:429})})).status,'failed');
 assert.equal((await sendMaintenanceEmail(config,'one@example.org',w,{fetchImpl:async()=>({ok:false,status:503})})).status,'unknown');
 assert.equal((await sendMaintenanceEmail(config,'one@example.org',w,{fetchImpl:async()=>({ok:true,json:async()=>({success:true,errors:[],result:{permanent_bounces:['one@example.org']}})})})).errorCode,'recipient_rejected');
});
test('non-admin roles cannot schedule, change, notify or retry windows; anonymous notices are denied',async t=>{
 let queries=0;const app=createApp({appEnv:'test',auth:{mode:'trusted-header',roleHeader:'x-role',emailHeader:'x-email',subjectHeader:'x-subject',auth0:{management:{}}}},{query:async()=>{queries++;throw new Error('Forbidden query');}});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));t.after(()=>new Promise(r=>server.close(r)));const base=`http://127.0.0.1:${server.address().port}`,id='11111111-1111-4111-8111-111111111111';
 assert.equal((await fetch(base+'/api/maintenance-notices')).status,401);
 for(const role of ['reader','power-user','cemetery-admin'])for(const [method,path] of [['GET','/api/admin/maintenance-windows'],['POST','/api/admin/maintenance-windows'],['PUT',`/api/admin/maintenance-windows/${id}`],['POST',`/api/admin/maintenance-windows/${id}/notify`],['POST',`/api/admin/maintenance-notifications/${id}/retry`]])assert.equal((await fetch(base+path,{method,headers:{'x-role':role,'x-email':'fixture@example.test','Content-Type':'application/json'},...(method==='GET'?{}:{body:JSON.stringify(input)})})).status,403);
 assert.equal(queries,0);
});
