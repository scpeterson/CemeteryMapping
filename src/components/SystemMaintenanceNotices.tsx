import {ApiError} from "../api/apiClient";
import {useEffect,useState} from 'react';
import {fetchMaintenanceNotices,maintenanceSchedule,type MaintenanceWindow} from '../api/maintenanceWindowsApi';
export function SystemMaintenanceNotices(){
 const [windows,setWindows]=useState<MaintenanceWindow[]>([]),[now,setNow]=useState(()=>Date.now());
 useEffect(()=>{
  let disposed=false;let controller:AbortController|undefined;
  const refresh=()=>{controller?.abort();controller=new AbortController();const signal=controller.signal;setNow(Date.now());void fetchMaintenanceNotices(signal).then(rows=>{if(!disposed)setWindows(Array.isArray(rows)?rows:[]);}).catch(error=>{if(!disposed&&!signal.aborted&&error instanceof ApiError&&[401,403].includes(error.status))setWindows([]);});};
  refresh();const timer=window.setInterval(refresh,60000);window.addEventListener('focus',refresh);
  return()=>{disposed=true;controller?.abort();window.clearInterval(timer);window.removeEventListener('focus',refresh);};
 },[]);
 const visible=windows.filter(w=>w?.status==='scheduled'&&typeof w.title==='string'&&typeof w.purpose==='string'&&typeof w.timeZone==='string'&&Number.isFinite(Date.parse(w.startsAt))&&new Date(w.endsAt).getTime()>now);
 return visible.length?<aside className="system-maintenance-notices" aria-label="System maintenance notices" aria-live="polite">{visible.map(w=><section key={w.id}><strong>{new Date(w.startsAt).getTime()<=now?'Maintenance in progress: ':'Scheduled maintenance: '}{w.title}</strong><p>{maintenanceSchedule(w)}</p><p>{w.purpose}</p><p>The application may be unavailable during this window.</p></section>)}</aside>:null;
}
