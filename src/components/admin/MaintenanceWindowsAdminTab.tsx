import {useDraftState,confirmDiscardChanges} from "../../hooks/useDraftState";
import {useEffect,useState} from 'react';
import {fetchMaintenanceWindows,maintenanceSchedule,saveMaintenanceWindow,notifyMaintenanceWindow,retryMaintenanceNotification,type MaintenanceWindow,type MaintenanceWindowInput} from '../../api/maintenanceWindowsApi';
import {Notice} from '../ui/Feedback';
const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
const localTime=(value:string)=>{const date=new Date(value);return new Date(date.getTime()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);};
const empty=()=>({title:'',purpose:'',startsAt:'',endsAt:'',status:'draft' as MaintenanceWindow['status']});
export function MaintenanceWindowsAdminTab(){
 const [now,setNow]=useState(()=>Date.now());
 const [windows,setWindows]=useState<MaintenanceWindow[]>([]),[emailEnabled,setEmailEnabled]=useState(false),[editing,setEditing]=useState<MaintenanceWindow>(),[form,setForm]=useDraftState(empty),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
 const reload=async()=>{setNow(Date.now());const result=await fetchMaintenanceWindows();setWindows(result.windows);setEmailEnabled(result.emailEnabled);};
 useEffect(()=>{let current=true;void fetchMaintenanceWindows().then(result=>{if(current){setWindows(result.windows);setEmailEnabled(result.emailEnabled);}}).catch(e=>{if(current)setError(e.message);});return()=>{current=false;};},[]);
 const act=async(fn:()=>Promise<void>)=>{setBusy(true);setError('');setMessage('');try{await fn();await reload();}catch(e){setError(e instanceof Error?e.message:'Maintenance action failed.');}finally{setBusy(false);}};
 const edit=(w:MaintenanceWindow)=>{if(!confirmDiscardChanges())return;setEditing(w);setForm({title:w.title,purpose:w.purpose,startsAt:localTime(w.startsAt),endsAt:localTime(w.endsAt),status:w.status});setError('');setMessage('');};
 return <section className="maintenance-window-admin"><h2>System maintenance windows</h2><p>Schedule application downtime and explain its purpose. Drafts are private. Scheduled windows appear to signed-in users; email is sent only when you choose Send notification.</p>
 {error&&<Notice tone="error">{error}</Notice>}{message&&<Notice tone="success">{message}</Notice>}
 {!emailEnabled&&<Notice>Maintenance email is not configured. You can still schedule in-app notices.</Notice>}
 <form className="admin-form maintenance-window-form" onSubmit={e=>{e.preventDefault();void act(async()=>{
  const start=new Date(form.startsAt),end=new Date(form.endsAt);
  if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||localTime(start.toISOString())!==form.startsAt||localTime(end.toISOString())!==form.endsAt)throw new Error('Choose valid local times. A clock-change gap cannot be scheduled.');
  const input:MaintenanceWindowInput={...form,timeZone,startsAt:start.toISOString(),endsAt:end.toISOString(),expectedVersion:editing?.version};
  await saveMaintenanceWindow(editing?.id,input);setEditing(undefined);setForm(empty());setMessage('Window saved. No email was sent.');
 });}}>
 <h3>{editing?'Edit maintenance window':'New maintenance window'}</h3>
 <label>Title<input required maxLength={160} disabled={busy} value={form.title} onChange={e=>setForm(current=>({...current,title:e.target.value}))}/></label>
 <label>Purpose<textarea required maxLength={4000} disabled={busy} value={form.purpose} onChange={e=>setForm(current=>({...current,purpose:e.target.value}))}/></label>
 <fieldset className="maintenance-window-schedule"><legend>Schedule</legend><p id="maintenance-window-time-zone">Enter start and end in your time zone: <strong>{timeZone}</strong>. Notices and email display this zone explicitly.</p><div className="maintenance-window-dates">
 <label>Start<input required aria-describedby="maintenance-window-time-zone" type="datetime-local" disabled={busy} value={form.startsAt} onChange={e=>setForm(current=>({...current,startsAt:e.target.value}))}/></label>
 <label>End<input required aria-describedby="maintenance-window-time-zone" type="datetime-local" disabled={busy} value={form.endsAt} onChange={e=>setForm(current=>({...current,endsAt:e.target.value}))}/></label>
 </div></fieldset>
 <label>Status<select aria-label="Status" disabled={busy} value={form.status} onChange={e=>setForm(current=>({...current,status:e.target.value as MaintenanceWindow['status']}))}><option value="draft">Draft</option><option value="scheduled">Scheduled — publish in-app notice</option>{editing&&<option value="cancelled">Cancelled — remove in-app notice</option>}</select></label>
 <div className="admin-form-actions"><button disabled={busy} type="submit">Save window</button>{editing&&<button disabled={busy} type="button" onClick={()=>{setEditing(undefined);setForm(empty());}}>Cancel editing</button>}</div>
 </form>
 <div className="maintenance-window-list-heading"><h3>Saved windows and notifications</h3><div className="admin-form-actions"><button className="secondary-button" type="button" disabled={busy} onClick={()=>void act(reload)}>Refresh windows and email status</button></div></div>
 {windows.length===0&&<p>No maintenance windows.</p>}
 {windows.map(w=>{const batch=w.notifications?.find(n=>n.revision===w.revision);return <article className="maintenance-window-card" key={w.id}><h3>{w.title}</h3><p>{w.status} · {maintenanceSchedule(w)}</p><p className="maintenance-window-purpose">{w.purpose}</p><div className="admin-form-actions"><button type="button" disabled={busy} onClick={()=>edit(w)}>Edit {w.title}</button>
 <button type="button" disabled={busy||!emailEnabled||w.status==='draft'||Boolean(batch)||w.status==='scheduled'&&new Date(w.endsAt).getTime()<=now} onClick={()=>{
  if(!window.confirm(`Send ${w.status==='cancelled'?'cancellation':'maintenance'} email for “${w.title}” to all active users? Each person receives a separate email. ${maintenanceSchedule(w)}\n\n${w.purpose}`))return;
  void act(async()=>{const result=await notifyMaintenanceWindow(w);setMessage(result.replayed?'This revision was already queued; no duplicate was created.':'Notification queued for active users. Refresh email status to check provider acceptance.');});
 }}>Send {w.status==='cancelled'?'cancellation':'notification'}</button></div>
 {w.notifications?.map(n=><div key={n.id}><p>Notification revision {n.revision}: {Object.entries(n.counts??{}).map(([status,count])=>`${status}: ${count}`).join(', ')||'No active recipients'}</p>{Boolean(n.counts?.failed)&&n.revision===w.revision&&<button type="button" disabled={busy||!emailEnabled} onClick={()=>{if(window.confirm('Retry only recipients the provider rejected? Accepted and uncertain deliveries will not be resent.'))void act(async()=>{const result=await retryMaintenanceNotification(n.id);setMessage(`${result.retried} rejected deliveries queued again.`);});}}>Retry rejected emails</button>}</div>)}
 </article>;})}
 <p>Email status “accepted” means the provider accepted or queued the message, not confirmed inbox receipt. “Unknown” requires checking provider logs before a separately reviewed resend. Editing a window does not send an update; use Send notification again for the new revision.</p>
 </section>;
}
