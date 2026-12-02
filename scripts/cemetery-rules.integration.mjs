import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import pg from 'pg';
import {localConfig} from './lib/local-db-review.mjs';

test('cemetery rules seed, guarded writes, history and stale protection',async()=>{
 const client=new pg.Client(localConfig('test'));await client.connect();
 try{
  await client.query('BEGIN');
  if(!(await client.query("SELECT to_regclass('public.cemetery_rules') AS name")).rows[0].name)await client.query(readFileSync('db/changelog/changes/527-cemetery-rules.sql','utf8'));
  const admin={id:randomUUID()};
  await client.query("INSERT INTO app_users(id,external_subject,email,display_name,role_name,is_active) VALUES($1,$2,$3,'Rules fixture','admin',true)",[admin.id,`fixture|${admin.id}`,`${admin.id}@example.test`]);
  const cemetery={id:randomUUID()};
  await client.query("INSERT INTO cemeteries(id,facility_id,name,geometry) VALUES($1,$2,'Rules fixture cemetery',ST_GeomFromText('MULTIPOLYGON(((0 0,0 1,1 1,1 0,0 0)))',4326))",[cemetery.id,`RULES-${cemetery.id}`]);
  // Exercise the migration's exact seed content against our isolated synthetic target.
  // Never depend on or change an existing cemetery's rule reference.
  const migration=readFileSync('db/changelog/changes/527-cemetery-rules.sql','utf8');
  const seed=migration.slice(migration.lastIndexOf('INSERT INTO cemetery_rules(cemetery_id,source_title,effective_date,summary)')).split('--rollback')[0];
  await client.query(seed.replace("WHERE facility_id='1'",'WHERE id=$1'),[cemetery.id]);
  const previous=(await client.query('SELECT * FROM cemetery_rules WHERE cemetery_id=$1',[cemetery.id])).rows[0];
  assert(previous.summary.includes('Trinity retains ownership of the land.'));
  const save=(actor,revision)=>client.query("SELECT save_cemetery_rules($1,$2,$3,'Test handbook','https://example.org/rules.pdf','2026-01-01','Test rules only','Integration test') AS rules",[actor,cemetery.id,revision]);
  await client.query('SET LOCAL ROLE cemetery_api');
  const saved=(await save(admin.id,Number(previous.revision))).rows[0].rules;
  await client.query('RESET ROLE');
  assert.equal(saved.summary,'Test rules only');assert.equal(Number(saved.revision),Number(previous.revision)+1);
  assert((await client.query('SELECT 1 FROM cemetery_rules_history WHERE cemetery_id=$1 AND actor_id=$2 AND after_value->>\'summary\'=\'Test rules only\'',[cemetery.id,admin.id])).rowCount);
  await client.query('SAVEPOINT stale');await assert.rejects(save(admin.id,Number(previous.revision)),e=>e.code==='40001');await client.query('ROLLBACK TO stale');
  await client.query('SAVEPOINT forbidden');await assert.rejects(save('00000000-0000-4000-8000-000000000000',saved.revision),e=>e.code==='42501');await client.query('ROLLBACK TO forbidden');
  const permissions=(await client.query("SELECT has_table_privilege('cemetery_api','cemetery_rules','UPDATE') AS update, has_table_privilege('cemetery_api','cemetery_rules_history','DELETE') AS delete")).rows[0];
  assert.equal(permissions.update,false);assert.equal(permissions.delete,false);
 }finally{await client.query('ROLLBACK');await client.end();}
});
