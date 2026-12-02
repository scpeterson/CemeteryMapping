import {validateUuid,requiredText} from '../inputValidation.mjs';
import {BadRequestError,ConflictError} from '../requestValidation.mjs';
import {canManagePolicy} from '../locationPolicyAdministration.mjs';

export function validateCemeteryRules(body={}) {
 const sourceTitle=requiredText(body.sourceTitle,'Source document reference',500);
 const summary=requiredText(body.summary,'Rules summary',60000);
 const reason=requiredText(body.reason,'Change reason',500);
 const sourceUrl=String(body.sourceUrl??'').trim();
 if(sourceUrl){let url;try{url=new URL(sourceUrl);}catch{throw new BadRequestError('Enter a valid HTTPS source URL.');}
  if(url.protocol!=='https:'||url.username||url.password||sourceUrl.length>2000||/\s/u.test(sourceUrl))throw new BadRequestError('Enter a valid HTTPS source URL.');}
 const date=body.effectiveDate;
 if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/u.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw new BadRequestError('Enter a valid effective date.');
 if(!Number.isSafeInteger(body.revision)||body.revision<0)throw new BadRequestError('Reload the rules before saving.');
 return {sourceTitle,sourceUrl,summary,reason,effectiveDate:date,revision:body.revision};
}
export function registerCemeteryRulesRoutes(app,{pool,requireReader,requireCemeteryAdmin}){
 const path='/api/cemeteries/:cemeteryId/rules';
 app.get(path,requireReader,async(req,res,next)=>{try{
  const id=validateUuid(req.params.cemeteryId,'Cemetery');
  const {rows}=await pool.query(`SELECT c.id,c.name,to_jsonb(r) AS rules FROM cemeteries c LEFT JOIN cemetery_rules r ON r.cemetery_id=c.id WHERE c.id=$1 AND c.deleted_at IS NULL`,[id]);
  if(!rows.length)return res.status(404).json({error:'Cemetery not found.'});
  res.json({...rows[0],canManage:Boolean(req.user.id&&canManagePolicy(req.user,{cemeteryId:id}))});
 }catch(e){next(e);}});
 app.put(path,requireCemeteryAdmin,async(req,res,next)=>{try{
  const id=validateUuid(req.params.cemeteryId,'Cemetery');
  if(!req.user.id||!canManagePolicy(req.user,{cemeteryId:id}))return res.status(403).json({error:'Rules permission denied.'});
  const v=validateCemeteryRules(req.body);
  const {rows}=await pool.query('SELECT save_cemetery_rules($1,$2,$3,$4,$5,$6,$7,$8) AS rules',[req.user.id,id,v.revision,v.sourceTitle,v.sourceUrl,v.effectiveDate,v.summary,v.reason]);
  res.json(rows[0].rules);
 }catch(e){if(e.code==='42501')return res.status(403).json({error:'Rules permission denied.'});
  if(['40001','40P01'].includes(e.code))return next(new ConflictError('Rules changed. Reload before saving; your draft has been kept.'));
  if(['23514','22023','22007','22008'].includes(e.code))return next(new BadRequestError('Review the cemetery, source, effective date and summary.'));
  next(e);
 }});
}
