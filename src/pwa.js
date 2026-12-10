import {ref,shallowRef} from 'vue';
const display=window.matchMedia('(display-mode: standalone)');
const inApp=()=>display.matches||navigator.standalone===true;
export const pwaInstalled=ref(inApp()),pwaOnline=ref(navigator.onLine!==false),pwaPrompt=shallowRef(null),pwaWaiting=shallowRef(null),pwaNotice=ref('');
let registration=null,reloadRequested=false,started=false;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pwaPrompt.value=e;});
window.addEventListener('appinstalled',()=>{pwaPrompt.value=null;pwaInstalled.value=true;pwaNotice.value='Aplicación instalada.';});
display.addEventListener?.('change',()=>{pwaInstalled.value=inApp();});
window.addEventListener('online',()=>{pwaOnline.value=true;});
window.addEventListener('offline',()=>{pwaOnline.value=false;});
export async function installPwa(){
 const event=pwaPrompt.value;if(!event)return false;
 pwaPrompt.value=null;
 try{await event.prompt();const choice=await event.userChoice;if(choice?.outcome==='accepted'){pwaNotice.value='Instalación aceptada. Busca el icono en tu dispositivo.';return true;}return false;}catch{return false;}
}
function checkWaiting(){if(registration?.waiting&&navigator.serviceWorker.controller)pwaWaiting.value=registration.waiting;}
export async function registerPwa(){
 if(started||!import.meta.env.PROD||!('serviceWorker' in navigator))return;started=true;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloadRequested){reloadRequested=false;location.reload();}else pwaWaiting.value=null;});
 try{
  registration=await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'});
  checkWaiting();registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed')checkWaiting();});});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){checkWaiting();registration.update().catch(()=>{});}});
 }catch{/* Browser installation may remain available; never block the site. */}
}
export function activatePwaUpdate(){if(!pwaWaiting.value)return;reloadRequested=true;pwaWaiting.value.postMessage({type:'ANDREA_ACTIVATE_UPDATE'});}
