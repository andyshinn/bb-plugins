/** A signal invalidates the running read. Timer ticks can simply share it. */
export function snapshotRefresh(read:(current:()=>boolean)=>Promise<void>){
 let pending:Promise<void>|undefined,again=false;
 return (signal=true)=>{
  if(pending){
   if(signal)again=true;
   return pending;
  }
  pending=(async()=>{
   try{
    do{
     again=false;
     await read(()=>!again);
    }while(again);
   }finally{pending=undefined;}
  })();
  return pending;
 };
}
