import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCemeteryRules,registerCemeteryRulesRoutes} from './routes/cemeteryRulesRoutes.mjs';
const id='11111111-1111-4111-8111-111111111111';
const input={sourceTitle:'Council handbook',sourceUrl:'https://example.org/rules.pdf',effectiveDate:'2026-01-01',summary:'Rules text',reason:'Approved update',revision:0};
test('rule input requires a real date, bounded source/summary/reason and safe source URL',()=>{
 assert.deepEqual(validateCemeteryRules(input),input);
 for(const change of [{effectiveDate:'2026-02-30'},{sourceUrl:'javascript:alert(1)'},{sourceUrl:'https://user:secret@example.org'},{sourceTitle:''},{summary:''},{reason:''},{revision:-1},{revision:'1'}])assert.throws(()=>validateCemeteryRules({...input,...change}));
});
test('readers can view references but cannot acquire management rights; cross-cemetery writes denied',async()=>{
 const routes={};const pool={query:async()=>({rows:[{id,name:'Cemetery',rules:null}]})};
 const noop=()=>{};registerCemeteryRulesRoutes({get:(p,...h)=>routes.get=h.at(-1),put:(p,...h)=>routes.put=h.at(-1)},{pool,requireReader:noop,requireCemeteryAdmin:noop});
 const response={status(code){this.code=code;return this;},json(value){this.value=value;return this;}};
 const req={params:{cemeteryId:id},user:{id,role:'reader',cemeteryAccess:[]},body:input};
 await routes.get(req,response,e=>{throw e;});assert.equal(response.value.canManage,false);assert.equal(response.value.rules,null);
 await routes.put({...req,user:{id,role:'cemetery-admin',cemeteryAccess:[{cemeteryId:'22222222-2222-4222-8222-222222222222',role:'cemetery-admin',canEdit:true}]}},response,e=>{throw e;});assert.equal(response.code,403);
});
