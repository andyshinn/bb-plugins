import {watchDocument} from './scoped-observer';
export function projectSurfaces(signal:AbortSignal){
 let host:HTMLDivElement|null=null;let key='';let frame=0;let menuProject:string|null=null;
 const scan=()=>{
  frame=0;
  const settings=[...document.querySelectorAll<HTMLElement>('[role=menu]:not([data-state=closed]) > [role=menuitem]')].find(i=>i.textContent?.trim()==='Project settings');
  const menuId=settings?.parentElement?.id;
  const trigger=menuId?[...document.querySelectorAll('[data-sidebar-project-id] [aria-controls]')].find(el=>el.getAttribute('aria-controls')===menuId):null;
  const id=trigger?.closest<HTMLElement>('[data-sidebar-project-id]')?.dataset.sidebarProjectId??menuProject;
  if(host&&(!host.isConnected||key!==id||!settings)){
   host.remove();host=null;key='';document.dispatchEvent(new CustomEvent('pc:surface',{detail:null}));
  }
  if(!id||!settings)return;
  const fresh=!host;
  if(!host){
   host=document.createElement('div');
   host.className='pc-menu-surface pc-settings';
   key=id;
  }
  const previous=settings.previousElementSibling;
  const anchor=previous?.classList.contains('pi-menu-host')?previous:settings;
  if(anchor.previousElementSibling!==host)anchor.before(host);
  if(fresh)document.dispatchEvent(new CustomEvent('pc:surface',{detail:{id,host}}));
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(scan);};
 const click=(e:Event)=>{const b=(e.target as Element)?.closest?.('button,[role="menuitem"]');const text=b?.textContent?.trim();const label=b?.getAttribute('aria-label');if(['Add a project','Add project','New project'].includes(text??'')||['Add a project','Add project','New project'].includes(label??''))document.dispatchEvent(new Event('pc:creating'));};
 const capture=(e:Event)=>{const target=e.target as Element;const trigger=target.closest?.('[aria-haspopup=menu]');const project=trigger?.closest<HTMLElement>('[data-sidebar-project-id]');if(project)menuProject=project.dataset.sidebarProjectId??null;};document.addEventListener('pointerdown',capture,true);document.addEventListener('keydown',capture,true);
 const ready=()=>{if(host)document.dispatchEvent(new CustomEvent('pc:surface',{detail:{id:key,host}}));else schedule();};
 const stopWatching=watchDocument(schedule,signal);document.addEventListener('click',click,true);document.addEventListener('pc:surfaces-ready',ready);schedule();
 const clean=()=>{
  document.removeEventListener('pointerdown',capture,true);document.removeEventListener('keydown',capture,true);stopWatching();cancelAnimationFrame(frame);host?.remove();document.removeEventListener('click',click,true);document.removeEventListener('pc:surfaces-ready',ready);};signal.addEventListener('abort',clean,{once:true});return clean;
}
