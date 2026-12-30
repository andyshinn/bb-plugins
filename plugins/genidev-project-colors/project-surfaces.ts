import {watchDocument} from './scoped-observer';
export function projectSurfaces(signal:AbortSignal){
 let host:HTMLDivElement|null=null;let key='';let frame=0;let menuProject:string|null=null;
 const scan=()=>{
  frame=0;
  const match=location.pathname.match(/^\/settings\/projects\/([^/]+)\/?$/);
  const settings=[...document.querySelectorAll<HTMLElement>('[role=menu]:not([data-state=closed]) > [role=menuitem]')].find(i=>i.textContent?.trim()==='Project settings');
  const menuId=settings?.parentElement?.id;
  const trigger=menuId?[...document.querySelectorAll('[data-sidebar-project-id] [aria-controls]')].find(el=>el.getAttribute('aria-controls')===menuId):null;
  const project=trigger?.closest<HTMLElement>('[data-sidebar-project-id]')?.dataset.sidebarProjectId??menuProject;
  const item=project?settings:null;
  const id=item?project:match?.[1];
  // BB 0.52 uses breadcrumbs instead of an h1. The first section follows the project metadata.
  const section=match&&!item?document.querySelector('main section[data-settings-anchor]'):null;
  let heading=match&&!item&&!section?document.querySelector('main h1'):null;
  while(heading?.parentElement&&!heading.parentElement.matches('main')&&!heading.parentElement.querySelector('h2'))heading=heading.parentElement;
  const target=item??section??heading;
  if(host&&(!host.isConnected||key!==id||!target||!!host.closest('[role=menu]')!==!!item)){
   host.remove();host=null;key='';document.dispatchEvent(new CustomEvent('pc:surface',{detail:null}));
  }
  if(!id||!target)return;
  const fresh=!host;
  if(!host){
   host=document.createElement('div');
   host.className=item?'pc-menu-surface pc-settings':'pc-project-surface pc-settings';
   key=id;
  }
  if(heading){
   if(heading.nextElementSibling!==host)heading.after(host);
  }else{
   const previous=target.previousElementSibling;
   const anchor=item&&previous?.classList.contains('pi-menu-host')?previous:target;
   if(anchor.previousElementSibling!==host)anchor.before(host);
  }
  if(fresh)document.dispatchEvent(new CustomEvent('pc:surface',{detail:{id,host}}));
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(scan);};
 const click=(e:Event)=>{const b=(e.target as Element)?.closest?.('button,[role="menuitem"]');const text=b?.textContent?.trim();const label=b?.getAttribute('aria-label');if(['Add a project','Add project','New project'].includes(text??'')||['Add a project','Add project','New project'].includes(label??''))document.dispatchEvent(new Event('pc:creating'));};
 const capture=(e:Event)=>{const target=e.target as Element;const trigger=target.closest?.('[aria-haspopup=menu]');const project=trigger?.closest<HTMLElement>('[data-sidebar-project-id]');if(project)menuProject=project.dataset.sidebarProjectId??null;};document.addEventListener('pointerdown',capture,true);document.addEventListener('keydown',capture,true);
 const ready=()=>{if(host)document.dispatchEvent(new CustomEvent('pc:surface',{detail:{id:key,host}}));else schedule();};
 const view=document.defaultView;
 const navigation=(view as (Window & {navigation?:EventTarget})|null)?.navigation;
 view?.addEventListener('popstate',schedule);
 navigation?.addEventListener('currententrychange',schedule);
 const stopWatching=watchDocument(schedule,signal);document.addEventListener('click',click,true);document.addEventListener('pc:surfaces-ready',ready);schedule();
 const clean=()=>{
  view?.removeEventListener('popstate',schedule);
  navigation?.removeEventListener('currententrychange',schedule);
  document.removeEventListener('pointerdown',capture,true);document.removeEventListener('keydown',capture,true);stopWatching();cancelAnimationFrame(frame);host?.remove();document.removeEventListener('click',click,true);document.removeEventListener('pc:surfaces-ready',ready);};signal.addEventListener('abort',clean,{once:true});return clean;
}
