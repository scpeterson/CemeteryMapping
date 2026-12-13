import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import pg from 'pg';
import {loadApiConfig} from '../server/config.mjs';
import {integrationAdminDatabase} from './lib/integration-admin.mjs';
import {validateMaintenanceWindow,saveMaintenanceWindow,listMaintenanceWindows,queueMaintenanceNotification,retryMaintenanceNotification} from '../server/maintenanceWindows.mjs';
import {processMaintenanceNotifications} from '../server/maintenanceEmail.mjs';
test('maintenance windows publish only scheduled notices and notifications preserve recipient privacy, deduplication and failure state',async()=>{
 const client=new pg.Client(integrationAdminDatabase(loadApiConfig()));await client.connect();
 const tx={query:(sql,args)=>client.query(sql,args),release(){}};
 const pool={query:tx.query,connect:async()=>({release(){},query:(sql,args)=>client.query(sql==='BEGIN'?'SAVEPOINT maintenance_test':sql==='COMMIT'?'RELEASE SAVEPOINT maintenance_test':sql==='ROLLBACK'?'ROLLBACK TO SAVEPOINT maintenance_test':sql,args)})};
 try{
  await client.query('BEGIN');const tag=randomUUID();
  // Scope active test recipients inside the rollback-only fixture transaction.
  await client.query('UPDATE app_users SET is_active=false');
  for(const [suffix,active]of [['active',true],['inactive',false]])await client.query(`INSERT INTO app_users(external_subject,email,role_name,is_active) VALUES($1,$2,'reader',$3)`,[tag+suffix,`${tag}-${suffix}@example.test`,active]);
  await client.query('SET LOCAL ROLE cemetery_api');
  const user={role:'admin'},config={enabled:true};
  const values={title:'Scheduled database work',purpose:'Backup and updates',startsAt:'2030-01-01T10:00:00Z',endsAt:'2030-01-01T11:00:00Z',timeZone:'America/New_York',status:'draft'};
  let w=await saveMaintenanceWindow(pool,null,validateMaintenanceWindow(values),user);
  assert.equal((await listMaintenanceWindows(pool,{publicNotice:true})).some(x=>x.id===w.id),false);
  await assert.rejects(queueMaintenanceNotification(pool,w.id,w.version,user),/Schedule/);
  w=await saveMaintenanceWindow(pool,w.id,validateMaintenanceWindow({...values,status:'scheduled',expectedVersion:w.version},{editing:true}),user);
  await assert.rejects(saveMaintenanceWindow(pool,w.id,{...values,expectedVersion:'0'},user),/changed since/);
  assert.equal((await listMaintenanceWindows(pool,{publicNotice:true})).some(x=>x.id===w.id),true);
  assert.equal((await client.query('SELECT count(*)::int n FROM maintenance_notification_batches WHERE window_id=$1',[w.id])).rows[0].n,0,'Saving does not queue emails');
  const batch=await queueMaintenanceNotification(pool,w.id,w.version,user);assert.equal((await queueMaintenanceNotification(pool,w.id,w.version,user)).replayed,true);
  assert.equal((await client.query('SELECT count(*)::int n FROM maintenance_notification_deliveries WHERE batch_id=$1',[batch.id])).rows[0].n,1,'Inactive recipient excluded');
  let sends=0;await processMaintenanceNotifications(pool,config,{send:async()=>{sends++;return {status:'accepted',messageId:'fake'};}});
  await processMaintenanceNotifications(pool,config,{send:async()=>{sends++;return {status:'accepted'};}});assert.equal(sends,1);
  w=await saveMaintenanceWindow(pool,w.id,{...values,status:'cancelled',expectedVersion:w.version},user);
  assert.equal((await listMaintenanceWindows(pool,{publicNotice:true})).some(x=>x.id===w.id),false);
  const cancel=await queueMaintenanceNotification(pool,w.id,w.version,user);
  await processMaintenanceNotifications(pool,config,{send:async(_config,_email,snapshot)=>{assert.equal(snapshot.status,'cancelled');return {status:'unknown',errorCode:'timeout'};}});
  assert.equal((await retryMaintenanceNotification(pool,cancel.id,user)).retried,0,'Unknown outcomes never retry automatically');
  await client.query("UPDATE maintenance_notification_deliveries SET status='failed' WHERE batch_id=$1",[cancel.id]);assert.equal((await retryMaintenanceNotification(pool,cancel.id,user)).retried,1);
  await client.query('UPDATE app_users SET is_active=false');
  await processMaintenanceNotifications(pool,config,{send:async()=>{throw new Error('Inactive recipient must not receive mail');}});
  assert.equal((await client.query('SELECT status FROM maintenance_notification_deliveries WHERE batch_id=$1',[cancel.id])).rows[0].status,'skipped');
  assert.ok((await client.query("SELECT count(*)::int n FROM audit_events WHERE target_table='system_maintenance_windows' AND target_record_id=$1",[w.id])).rows[0].n>=3);
 }finally{await client.query('ROLLBACK');await client.end();}
});
test('concurrent notification requests create one batch and stale concurrent edits conflict',async()=>{
 const pool=new pg.Pool(integrationAdminDatabase(loadApiConfig()));let w;
 try{
  const user={role:'admin'};const input=validateMaintenanceWindow({title:'Concurrent notification fixture',purpose:'No real email is sent.',startsAt:'2035-01-01T10:00:00Z',endsAt:'2035-01-01T11:00:00Z',timeZone:'UTC',status:'scheduled'});
  w=await saveMaintenanceWindow(pool,null,input,user);
  const replies=await Promise.all([queueMaintenanceNotification(pool,w.id,w.version,user),queueMaintenanceNotification(pool,w.id,w.version,user)]);
  assert.equal(replies[0].id,replies[1].id);assert.equal(replies.filter(r=>!r.replayed).length,1);
  const edits=await Promise.allSettled([saveMaintenanceWindow(pool,w.id,{...input,title:'First edit',expectedVersion:w.version},user),saveMaintenanceWindow(pool,w.id,{...input,title:'Second edit',expectedVersion:w.version},user)]);
  assert.equal(edits.filter(r=>r.status==='fulfilled').length,1);assert.equal(edits.filter(r=>r.status==='rejected'&&r.reason.name==='ConflictError').length,1);
 }finally{
  if(w){await pool.query('DELETE FROM maintenance_notification_deliveries WHERE batch_id IN(SELECT id FROM maintenance_notification_batches WHERE window_id=$1)',[w.id]);await pool.query('DELETE FROM maintenance_notification_batches WHERE window_id=$1',[w.id]);await pool.query('DELETE FROM system_maintenance_windows WHERE id=$1',[w.id]);}
  await pool.end();
 }
});
