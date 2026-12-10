<script setup>
import {ref,computed,watch,onMounted,onUnmounted,nextTick} from 'vue';
import {QIcon} from 'quasar';
const props=defineProps({items:{type:Array,default:()=>[]},initialId:{type:String,default:''},blocked:Boolean,motion:{type:Boolean,default:true},contact:{type:Function,default:()=>''},saved:{type:Function,default:()=>false}});
const emit=defineEmits(['open','save']);
const track=ref(null),index=ref(0),muted=ref(true),playing=ref(false),ready=ref(false),failed=ref(false),progress=ref(0),message=ref(''),manualPause=ref(false),inView=ref(true);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const autoplay=computed(()=>props.motion&&!reduced.matches&&!navigator.connection?.saveData);
const active=computed(()=>props.items[index.value]);
let observer=null,raf=0,alive=true;
const video=()=>track.value?.querySelector('video[data-current]');
function pause(){video()?.pause();}
async function tryPlay(force=false){await nextTick();if(!alive||props.blocked||document.hidden||!inView.value||manualPause.value&&!force||!force&&!autoplay.value)return;const el=video();if(!el)return;el.muted=muted.value;try{await el.play();}catch{/* Manual play remains available. */}}
function switchTo(n,scroll=false){n=Math.max(0,Math.min(props.items.length-1,n));if(n!==index.value){pause();index.value=n;playing.value=false;ready.value=false;failed.value=false;manualPause.value=false;progress.value=0;message.value='';tryPlay();}if(scroll&&track.value)track.value.scrollTo({top:n*track.value.clientHeight,behavior:'auto'});}
function onScroll(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const el=track.value;if(el?.clientHeight)switchTo(Math.round(el.scrollTop/el.clientHeight));});}
function move(d){switchTo(index.value+d,true);}
function togglePlay(){const el=video();if(!el||props.blocked)return;if(!el.paused){manualPause.value=true;el.pause();}else{manualPause.value=false;tryPlay(true);}}
function toggleSound(){muted.value=!muted.value;const el=video();if(el){el.muted=muted.value;if(el.paused&&!manualPause.value)tryPlay(true);}}
function onTime(e){const el=e.target;progress.value=Number.isFinite(el.duration)&&el.duration>0?el.currentTime/el.duration:0;}
function onReady(e){if(e.target!==video())return;ready.value=true;tryPlay();}
function onError(e){if(e.target!==video())return;failed.value=true;playing.value=false;}
function visibility(){if(document.hidden)pause();else tryPlay();}
function open(p){pause();emit('open',p);}
async function share(p){const url=location.origin+'/reels?video='+encodeURIComponent(p.id);message.value='';try{if(navigator.share)await navigator.share({title:p.title,url});else if(navigator.clipboard){await navigator.clipboard.writeText(url);message.value='Enlace copiado.';}else message.value=url;}catch(e){if(e.name!=='AbortError')message.value='Enlace: '+url;}}
function keydown(e){if(e.target.closest('button,a,input,select'))return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();move(e.key==='ArrowDown'?1:-1);}else if(e.key===' '){e.preventDefault();togglePlay();}}
function reset(){const wanted=props.items.findIndex(p=>String(p.id)===props.initialId);switchTo(wanted>=0?wanted:0,true);tryPlay();}
watch(()=>props.initialId,reset);
watch(()=>props.items.map(p=>String(p.id)).join(','),(n,o)=>{const old=o?.split(',')[index.value],keep=props.items.findIndex(p=>String(p.id)===old);if(keep>=0)switchTo(keep,true);else reset();});
watch(()=>props.blocked,v=>{if(v)pause();else tryPlay();});
watch(()=>props.motion,v=>{if(!v)pause();else tryPlay();});
watch(()=>active.value?.video_url,()=>{failed.value=false;tryPlay();});
onMounted(()=>{reset();document.addEventListener('visibilitychange',visibility);if('IntersectionObserver'in window&&track.value){observer=new IntersectionObserver(entries=>{inView.value=entries[0].intersectionRatio>=.45;if(inView.value)tryPlay();else pause();},{threshold:[0,.45]});observer.observe(track.value);}});
onUnmounted(()=>{alive=false;pause();observer?.disconnect();cancelAnimationFrame(raf);document.removeEventListener('visibilitychange',visibility);});
</script>
<template>
<div v-if="!items.length" class="empty"><q-icon name="movie" size="46px"/><h3>Pronto compartiremos nuevos videos</h3><p>Mientras tanto, explora nuestro catálogo.</p><a href="/catalogo" class="outline">Ver colección</a></div>
<div v-else class="reels-layout"><div class="reels-player-shell">
 <div ref="track" class="reels-track" tabindex="0" aria-label="Videos. Desliza hacia arriba o abajo para cambiar." @scroll.passive="onScroll" @keydown="keydown">
  <article v-for="(p,i) in items" :key="p.id" class="reel-slide" :aria-label="p.title" :aria-hidden="i!==index" :inert="i!==index">
   <img v-if="p.image_url" class="reel-poster" :src="p.image_url" :alt="''" loading="lazy"/>
   <template v-if="i===index"><video :key="p.id+':'+p.video_url" data-current :src="p.video_url" :poster="p.image_url||undefined" :data-analytics-video="p.id" :muted="muted" loop playsinline preload="metadata" :aria-label="'Video de '+p.title" @loadeddata="onReady" @play="playing=true" @pause="playing=false" @timeupdate="onTime" @error="onError"/>
   <div class="reel-gradient"/>
   <div class="reel-top"><span><q-icon name="smart_display" size="20px"/> {{i+1}} / {{items.length}}</span><button class="reel-circle" :aria-label="muted?'Activar sonido':'Silenciar'" @click="toggleSound"><q-icon :name="muted?'volume_off':'volume_up'" size="23px"/></button></div>
   <button v-if="!failed" class="reel-center" :class="{'reel-playing':playing}" type="button" :aria-label="playing?'Pausar video':'Reproducir video'" @click="togglePlay"><q-icon :name="playing?'pause':'play_arrow'" size="42px"/></button>
   <div v-if="failed" class="reel-error"><q-icon name="error_outline" size="28px"/><p>No se pudo reproducir este video.</p><a :href="p.video_url" target="_blank" rel="noopener noreferrer">Abrir video</a></div>
   <div class="reel-info"><small>{{p.category}} · Yanbal con Andrea</small><h2>{{p.title}}</h2><details v-if="p.description"><summary>Más información</summary><p>{{p.description}}</p></details><div class="reel-links"><a v-if="p.kind!=='news'" :href="'/producto/'+p.id" class="reel-detail" @click.prevent="open(p)">Ver producto <q-icon name="arrow_outward"/></a><button v-else type="button" class="reel-detail" @click="open(p)">Ver historia <q-icon name="arrow_outward"/></button><a v-if="contact(p.kind==='news'?undefined:p)" :href="contact(p.kind==='news'?undefined:p)" :data-analytics-product="p.kind==='news'?undefined:p.id" class="reel-contact" target="_blank" rel="noopener noreferrer" @click="pause">Consultar <q-icon name="chat"/></a></div><p v-if="message" class="reel-message" role="status">{{message}}</p></div>
   <div class="reel-side"><button v-if="p.kind!=='news'" type="button" class="reel-circle" :aria-label="saved(p)?'Quitar de mi lista':'Guardar producto'" :aria-pressed="saved(p)" @click="emit('save',p)"><q-icon :name="saved(p)?'favorite':'favorite_border'" size="25px"/></button><button type="button" class="reel-circle" aria-label="Compartir video" @click="share(p)"><q-icon name="share" size="24px"/></button><button type="button" class="reel-circle" :aria-label="playing?'Pausar':'Reproducir'" @click="togglePlay"><q-icon :name="playing?'pause':'play_arrow'" size="25px"/></button></div>
   <div class="reel-progress"><i :style="{width:Math.round(progress*100)+'%'}"/></div></template>
  </article>
 </div>
 <div class="reels-nav"><button class="reels-arrow" aria-label="Video anterior" :disabled="index===0" @click="move(-1)"><q-icon name="keyboard_arrow_up" size="28px"/></button><button class="reels-arrow" aria-label="Siguiente video" :disabled="index>=items.length-1" @click="move(1)"><q-icon name="keyboard_arrow_down" size="28px"/></button></div>
</div><aside class="reels-guide"><span class="eyebrow">DESCUBRE MÁS</span><h2>Un momento con Andrea</h2><p>Explora videos de belleza, productos y recuerdos. Guarda tus favoritos o consulta directamente por WhatsApp.</p><p class="reels-guide-note"><q-icon name="volume_off"/> Los videos empiezan sin sonido cuando el navegador lo permite. Actívalo cuando quieras.</p><div class="reels-guide-list"><button v-for="(p,i) in items" :key="p.id" :class="{active:i===index}" :aria-current="i===index?'true':undefined" @click="switchTo(i,true)"><img v-if="p.image_url" :src="p.image_url" :alt="''" loading="lazy"/><q-icon v-else name="movie"/><span>{{p.title}}</span><q-icon :name="i===index?'play_circle':'chevron_right'"/></button></div></aside></div>
</template>