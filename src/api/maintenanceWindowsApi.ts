import {apiBaseUrl} from '../config/environment';
import {authorizedFetch,jsonRequest,jsonResponse,normalizeBaseUrl} from './apiClient';
export interface MaintenanceWindow {
 id:string; title:string; purpose:string; startsAt:string; endsAt:string; timeZone:string;
 status:'draft'|'scheduled'|'cancelled'; revision:number; version:string;
 notifications?:{id:string;revision:number;created_at:string;counts:Record<string,number>|null}[];
}
export type MaintenanceWindowInput=Pick<MaintenanceWindow,'title'|'purpose'|'startsAt'|'endsAt'|'timeZone'|'status'>&{expectedVersion?:string};
const url=(path:string)=>normalizeBaseUrl(apiBaseUrl)+path;
export const fetchMaintenanceNotices=(signal?:AbortSignal)=>authorizedFetch(url('/maintenance-notices'),{signal}).then(r=>jsonResponse<MaintenanceWindow[]>(r,'Maintenance notices'));
export const fetchMaintenanceWindows=()=>authorizedFetch(url('/admin/maintenance-windows')).then(r=>jsonResponse<{windows:MaintenanceWindow[];emailEnabled:boolean}>(r,'Maintenance windows'));
export const saveMaintenanceWindow=(id:string|undefined,input:MaintenanceWindowInput)=>authorizedFetch(url('/admin/maintenance-windows'+(id?`/${encodeURIComponent(id)}`:'')),jsonRequest(id?'PUT':'POST',input)).then(r=>jsonResponse<MaintenanceWindow>(r,'Maintenance window'));
export const notifyMaintenanceWindow=(w:MaintenanceWindow)=>authorizedFetch(url(`/admin/maintenance-windows/${encodeURIComponent(w.id)}/notify`),jsonRequest('POST',{expectedVersion:w.version})).then(r=>jsonResponse<{id:string;replayed:boolean}>(r,'Maintenance notification'));
export const retryMaintenanceNotification=(id:string)=>authorizedFetch(url(`/admin/maintenance-notifications/${encodeURIComponent(id)}/retry`),jsonRequest('POST',{})).then(r=>jsonResponse<{retried:number}>(r,'Maintenance notification retry'));
export function maintenanceSchedule(w:Pick<MaintenanceWindow,'startsAt'|'endsAt'|'timeZone'>){
 const format=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short',timeZone:w.timeZone});
 return `${format.format(new Date(w.startsAt))} – ${format.format(new Date(w.endsAt))} (${w.timeZone})`;
}
