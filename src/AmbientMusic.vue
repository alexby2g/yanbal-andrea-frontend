<script setup>
import {ref,watch,onMounted,onUnmounted,computed} from 'vue';
import {QBtn,QIcon} from 'quasar';
const props=defineProps({config:{type:Object,required:true},route:String,blocked:Boolean});
const audio=ref(null),playing=ref(false),expanded=ref(false),loading=ref(false),message=ref(''),override=ref(null);
const volume=computed(()=>override.value??props.config.volume);
let alive=true,attempt=0;
function stop(reason=''){attempt++;audio.value?.pause();playing.value=false;loading.value=false;if(reason)message.value=reason;}
function applyVolume(){if(audio.value){try{audio.value.volume=Math.max(0,Math.min(1,volume.value/100));}catch{}audio.value.muted=volume.value===0;}}
function changeVolume(e){override.value=Number(e.target.value);applyVolume();}
function activeVideo(){return [...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);}
async function toggle(){
 if(playing.value||loading.value){stop();return;}
 if(props.blocked||activeVideo()){message.value='Pausa el video o cierra la ventana para escuchar música.';expanded.value=true;return;}
 message.value='';const a=audio.value;if(!a)return;const id=++attempt;loading.value=true;
 try{if(!a.getAttribute('src'))a.src=props.config.audio_url;applyVolume();await a.play();if(!alive||id!==attempt||props.blocked){a.pause();return;}playing.value=true;}
 catch{if(alive&&id===attempt){message.value='No se pudo reproducir. Intenta nuevamente.';expanded.value=true;}}
 finally{if(id===attempt)loading.value=false;}
}
function onVideo(e){if(e.target instanceof HTMLVideoElement)stop();}
function onVisibility(){if(document.hidden)stop();}
function onAudioPause(){playing.value=false;}
function onAudioEnd(){playing.value=false;}
function onAudioError(){if(!alive)return;stop('No se pudo cargar el audio. Intenta nuevamente.');}
watch(()=>props.blocked,v=>{if(v)stop();});
watch(()=>props.config.audio_url,()=>{stop();if(audio.value){audio.value.removeAttribute('src');audio.value.load();}message.value='';});
watch(()=>props.config.volume,()=>{if(override.value===null)applyVolume();});
onMounted(()=>{document.addEventListener('play',onVideo,true);document.addEventListener('visibilitychange',onVisibility);window.addEventListener('pagehide',stopPage);});
function stopPage(){stop();}
onUnmounted(()=>{alive=false;stop();if(audio.value){audio.value.removeAttribute('src');audio.value.load();}document.removeEventListener('play',onVideo,true);document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('pagehide',stopPage);});
</script>
<template>
<div v-show="!blocked" class="ambient-music" :class="{expanded}">
 <audio ref="audio" preload="none" :loop="config.loop" @pause="onAudioPause" @ended="onAudioEnd" @error="onAudioError"/>
 <div v-if="expanded" class="ambient-panel">
  <div class="ambient-panel-head"><div><small>AMBIENTE MUSICAL</small><strong>{{config.title}}</strong></div><q-btn flat dense round icon="close" aria-label="Cerrar controles de música" @click="expanded=false"/></div>
  <label>Volumen <strong>{{volume}}%</strong><input type="range" min="0" max="50" step="1" :value="volume" aria-label="Volumen de música" @input="changeVolume"></label>
  <p v-if="message" role="status">{{message}}</p><small>La música se pausa al reproducir videos. Puedes detenerla cuando quieras.</small>
 </div>
 <div class="ambient-pill"><q-btn flat round dense :icon="playing?'pause':'play_arrow'" :aria-label="playing?'Pausar música ambiental':'Reproducir música ambiental'" :loading="loading" @click="toggle"/><button type="button" class="ambient-label" :aria-expanded="expanded" @click="expanded=!expanded"><q-icon name="music_note" size="17px"/><span>{{playing?'Música activa':'Música ambiental'}}</span><q-icon :name="expanded?'expand_more':'expand_less'" size="16px"/></button></div>
</div>
</template>
