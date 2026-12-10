// Deduplicate overlapping refreshes and reuse only a recent successful in-memory snapshot.
export function createRefresh(task,{ttl=30000,now=()=>Date.now()}={}){
 let pending=null,lastSuccess=-Infinity;
 function run(force=true){
  if(pending)return pending;
  if(!force&&now()-lastSuccess<ttl)return Promise.resolve(true);
  pending=Promise.resolve().then(task).then(result=>{if(result!==false)lastSuccess=now();return result;}).finally(()=>{pending=null;});
  return pending;
 }
 return {run};
}
