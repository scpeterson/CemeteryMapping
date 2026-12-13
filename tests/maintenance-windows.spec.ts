import {expect,test} from '@playwright/test';
import {fixture,showApplicationActions} from './fixtures/cemetery';
import type {MaintenanceWindow} from '../src/api/maintenanceWindowsApi';
test.use({timezoneId:'America/New_York'});
const windowRecord:MaintenanceWindow={id:'11111111-1111-4111-8111-111111111111',title:'Database upgrade',purpose:'Apply security updates and verify backups.',startsAt:'2030-01-02T14:00:00Z',endsAt:'2030-01-02T15:00:00Z',timeZone:'America/New_York',status:'scheduled',revision:1,version:'1',notifications:[]};
test('scheduled maintenance notice preserves mobile map and header access',async({page})=>{
 await page.setViewportSize({width:390,height:844});await fixture(page);
 await page.route('**/api/maintenance-notices',route=>route.fulfill({json:[windowRecord]}));
 await page.goto('/tests/auth.html');const notice=page.getByRole('complementary',{name:'System maintenance notices'});
 await expect(notice).toContainText(windowRecord.title);await expect(notice).toContainText(windowRecord.purpose);await expect(notice).toContainText('America/New_York');
 await expect(page.getByRole('banner')).toBeVisible();await expect(page.getByRole('navigation',{name:'Workspace views'})).toBeVisible();
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);expect(overflow).toBe(false);
 await showApplicationActions(page);await expect(page.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();
});
test('system administrator saves purpose and schedule without email, then explicitly notifies and sees status',async({page})=>{
 await fixture(page);let windows:MaintenanceWindow[]=[];let sends=0;let fail=true;
 await page.route('**/api/admin/**',async route=>{
  const path=new URL(route.request().url()).pathname;
  if(path==='/api/admin/access-request-stats')return route.fulfill({json:{pending:0,lastHour:0,limits:{pending:100,hourly:100}}});
  if(path==='/api/admin/cemetery-records')return route.fulfill({json:{cemeteries:[],sections:[],lots:[]}});
  if(path.endsWith('/notify')){sends++;windows=windows.map(w=>({...w,notifications:[{id:'batch-1',revision:w.revision,created_at:'2030-01-01',counts:{accepted:1}}]}));return route.fulfill({status:202,json:{id:'batch-1',replayed:false}});}
  if(path==='/api/admin/maintenance-windows'){
   if(route.request().method()==='POST'){
    if(fail){fail=false;return route.fulfill({status:409,json:{error:'Please review this schedule and try again.'}});}
    windows=[{...windowRecord,...route.request().postDataJSON()}];return route.fulfill({status:201,json:windows[0]});
   }
   return route.fulfill({json:{windows,emailEnabled:true}});
  }
  return route.fulfill({json:[]});
 });
 await page.goto('/tests/auth.html');await showApplicationActions(page);await page.getByRole('button',{name:/^Open administration:/}).click();
 const dialog=page.getByRole('dialog',{name:'Admin management'});await dialog.getByRole('button',{name:'Maintenance windows',exact:true}).click();
 await dialog.getByLabel('Title',{exact:true}).fill(windowRecord.title);await dialog.getByRole('textbox',{name:'Purpose',exact:true}).fill(windowRecord.purpose);
 await dialog.getByLabel('Start',{exact:true}).fill('2030-01-02T09:00');await dialog.getByLabel('End',{exact:true}).fill('2030-01-02T10:00');await dialog.getByLabel('Status',{exact:true}).selectOption('scheduled');
 await dialog.getByRole('button',{name:'Save window',exact:true}).click();await expect(dialog.getByRole('alert')).toContainText('review this schedule');await expect(dialog.getByRole('textbox',{name:'Purpose',exact:true})).toHaveValue(windowRecord.purpose);
 await dialog.getByRole('button',{name:'Save window',exact:true}).click();await expect(dialog).toContainText('Window saved. No email was sent.');expect(sends).toBe(0);
 page.once('dialog',d=>d.accept());await dialog.getByRole('button',{name:'Send notification',exact:true}).click();await expect(dialog).toContainText('accepted: 1');expect(sends).toBe(1);await expect(dialog.getByRole('button',{name:'Send notification',exact:true})).toBeDisabled();
});
test('cemetery administrator cannot open system maintenance scheduling',async({page})=>{
 await fixture(page);await page.route('**/api/me',route=>route.fulfill({json:{role:'cemetery-admin',assignedCemeteryIds:[],permissions:{canOpenAdminPanel:true,canManageUsers:false,canViewOwnership:true}}}));
 await page.route('**/api/admin/cemetery-records',route=>route.fulfill({json:{cemeteries:[],sections:[],lots:[]}}));await page.goto('/tests/auth.html');await showApplicationActions(page);await page.getByRole('button',{name:/^Open administration:/}).click();
 await expect(page.getByRole('dialog',{name:'Admin management'}).getByRole('button',{name:'Maintenance windows',exact:true})).toHaveCount(0);
});
