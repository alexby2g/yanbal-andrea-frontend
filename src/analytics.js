// First-party counters only. No visitor IDs, query strings, referrers or personal data sent.
export function createAnalytics(api,allowed){
 const offKey='andrea_analytics_off',dayKey='andrea_analytics_day';
 let optOut=false,lastPath='',lastDay='',page='other',queue=[],timer=null,mounted=false;
 try{optOut=localStorage.getItem(offKey)==='1';}catch{}
 const privateMode=()=>navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
 const disabled=()=>optOut||privateMode();
 const enabled=()=>allowed()&&!disabled();
 const day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/La_Paz',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 function flush(){if(timer!==null){clearTimeout(timer);timer=null;}const batch=queue.splice(0,24);if(!batch.length)return;if(disabled())return;try{fetch(api+'/api/analytics/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({events:batch}),credentials:'omit',keepalive:true}).catch(()=>{});}catch{}if(queue.length)flush();}
 function event(kind,post_id,photo){if(!enabled())return;queue.push({kind,page,...(post_id?{post_id:String(post_id)}:{}),...(photo?{photo}:{})});if(queue.length>=24)flush();else if(timer===null)timer=setTimeout(flush,250);}
 function pageView(path){if(!enabled()){lastPath='';return;}if(path==='/admin')return;page=path==='/'?'home':path==='/catalogo'?'catalog':path==='/revista'?'magazine':path==='/recuerdos'?'memories':path==='/reels'?'reels':path==='/equipo'?'team':path==='/regalos'?'gifts':/^\/producto\/\d+$/.test(path)?'product':'other';const today=day();if(lastPath!==path||lastDay!==today){let seen=false;try{seen=sessionStorage.getItem(dayKey)===today;}catch{seen=lastDay===today;}if(!seen){event('session_start');try{sessionStorage.setItem(dayKey,today);}catch{}}event('page_view');lastPath=path;lastDay=today;}}
 function setDisabled(v){optOut=!!v;try{localStorage.setItem(offKey,v?'1':'0');}catch{}if(v){queue=[];lastPath='';if(timer!==null){clearTimeout(timer);timer=null;}}}
 function click(e){if(!enabled())return;const a=e.target.closest?.('a[href]');if(!a)return;let u;try{u=new URL(a.href);}catch{return;}if(u.protocol!=='https:'||!['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(u.hostname))return;event('whatsapp_click');const ids=(a.dataset.analyticsProducts||a.dataset.analyticsProduct||'').split(',').filter(x=>/^[1-9]\d{0,17}$/.test(x));for(const id of [...new Set(ids)].slice(0,20))event('whatsapp_product',id);flush();}
 const played=new WeakSet();
 function play(e){if(!enabled()||!e.target.matches?.('video')||played.has(e.target))return;const id=e.target.closest('[data-analytics-video]')?.dataset.analyticsVideo;if(id){played.add(e.target);event('video_play',id);}}
 function visibility(){if(document.visibilityState==='hidden')flush();}
 function mount(){if(mounted)return;mounted=true;document.addEventListener('click',click,true);document.addEventListener('play',play,true);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',flush);}
 function destroy(){flush();document.removeEventListener('click',click,true);document.removeEventListener('play',play,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',flush);mounted=false;}
 return {event,page:pageView,disabled,setDisabled,mount,destroy};
}
