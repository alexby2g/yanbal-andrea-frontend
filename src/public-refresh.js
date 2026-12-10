// Deduplicate reads; fresh() queues one new snapshot after any in-flight request.
export function createRefresh(task,{ttl=30000,now=()=>Date.now()}={}){
 let pending=null,queued=null,lastSuccess=-Infinity;
 function run(force=true){
  if(pending)return pending;
  if(!force&&now()-lastSuccess<ttl)return Promise.resolve(true);
  pending=Promise.resolve().then(task).then(result=>{lastSuccess=result===false?-Infinity:now();return result;},err=>{lastSuccess=-Infinity;throw err;}).finally(()=>{pending=null;});
  return pending;
 }
 function fresh(){
  if(queued)return queued;
  if(!pending)return run(true);
  queued=pending.catch(()=>false).then(()=>{queued=null;return run(true);});
  return queued;
 }
 return {run,fresh};
}
