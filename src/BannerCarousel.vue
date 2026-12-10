<script setup>
import {computed,ref,watch,onMounted,onUnmounted} from 'vue';
import {QIcon} from 'quasar';
const props=defineProps({items:{type:Array,default:()=>[]},resolveLink:{type:Function,default:()=>''},variant:{type:String,default:'home'},auto:{type:Boolean,default:true}});
const emit=defineEmits(['navigate']);
const index=ref(0),paused=ref(false),hovered=ref(false),focused=ref(false),reduced=ref(false),visible=ref(true),small=ref(false),tilts=ref({});
const capacity=computed(()=>props.variant==='preview'?3:small.value?2:3);
const frames=computed(()=>{
 const result=[];let group=[];
 function flush(){if(!group.length)return;const n=Math.min(capacity.value,group.length);
  if(group.length<=n)result.push({wide:false,items:group});
  else for(let i=0;i<group.length;i++)result.push({wide:false,items:Array.from({length:n},(_,j)=>group[(i+j)%group.length])});
  group=[];
 }
 for(const b of props.items){if(b.layout==='wide'||(!b.layout&&b.image_url==='/brand/perfumes.webp')){flush();result.push({wide:true,items:[b]});}else group.push(b);}flush();return result;
});
const frame=computed(()=>frames.value[index.value]||frames.value[0]);
const cards=computed(()=>frame.value?.items||[]);
let timer=null,mq=null,mobileQuery=null,touch=null,suppressClick=0;
function reset(id){if(id===undefined)tilts.value={};else delete tilts.value[id];}
function step(delta){if(frames.value.length<2)return;index.value=(index.value+delta+frames.value.length)%frames.value.length;reset();}
function select(i){index.value=i;reset();}
function pointer(e,item){if(e.pointerType!=='mouse'||reduced.value||!matchMedia('(hover:hover)').matches)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilts.value[item.id]={'--banner-rx':(-y*9)+'deg','--banner-ry':(x*11)+'deg','--banner-x':(x*6)+'px','--banner-y':(y*6)+'px'};}
function start(e){if(e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null;}
function end(e){if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4&&frames.value.length>1){step(dx<0?1:-1);suppressClick=Date.now()+350;}touch=null;}
function href(b){return props.resolveLink(b)||'';}
function external(b){return /^https:\/\//i.test(href(b));}
function link(e,b){const h=href(b);if(Date.now()<suppressClick||!h){e.preventDefault();return;}if(!external(b)&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();emit('navigate',h);}}
function motion(){reduced.value=!!mq?.matches;}
function resize(){small.value=!!mobileQuery?.matches;}
function visibility(){visible.value=!document.hidden;}
function clear(){if(timer!==null){clearInterval(timer);timer=null;}}
function schedule(){clear();if(props.auto&&frames.value.length>1&&!paused.value&&!hovered.value&&!focused.value&&!reduced.value&&visible.value)timer=setInterval(()=>step(1),6500);}
watch(()=>frames.value.map(f=>f.items.map(x=>x.id).join(',')).join('|'),()=>{index.value=0;reset();schedule();});
watch([paused,hovered,focused,reduced,visible,()=>props.auto],schedule);
onMounted(()=>{mq=matchMedia('(prefers-reduced-motion:reduce)');mobileQuery=matchMedia('(max-width: 520px)');motion();resize();mq.addEventListener?.('change',motion);mobileQuery.addEventListener?.('change',resize);document.addEventListener('visibilitychange',visibility);visibility();schedule();});
onUnmounted(()=>{clear();mq?.removeEventListener?.('change',motion);mobileQuery?.removeEventListener?.('change',resize);document.removeEventListener('visibilitychange',visibility);});
</script>
<template>
<section :class="['dynamic-banner','dynamic-banner-'+variant]" aria-label="Escaparate de campaña" @mouseenter="hovered=true" @mouseleave="hovered=false;reset()" @focusin="focused=true" @focusout="focused=$event.currentTarget.contains($event.relatedTarget)">
 <div v-if="frame" :class="['showcase-stage',{'showcase-wide':frame.wide}]" :style="{'--slots':cards.length}" @touchstart.passive="start" @touchend.passive="end" @touchcancel="touch=null">
  <TransitionGroup name="showcase-shift">
  <div v-for="(b,i) in cards" :key="b.id" :class="['showcase-slot',{'showcase-center':cards.length===3&&i===1}]" :style="tilts[b.id]" @pointermove="pointer($event,b)" @pointerleave="reset(b.id)">
   <component :is="href(b)?'a':'div'" :href="href(b)||undefined" :target="external(b)?'_blank':undefined" :rel="external(b)?'noopener noreferrer':undefined" class="banner-visual" @click="link($event,b)">
    <img :key="b.image_url" :class="{'bundled-banner':b.image_url?.startsWith('/brand/')}" :src="b.image_url" :alt="b.alt_text" draggable="false" decoding="async"/>
    <div v-if="b.title||b.subtitle||(b.button_text&&href(b))" class="banner-caption"><strong v-if="b.title">{{b.title}}</strong><p v-if="b.subtitle">{{b.subtitle}}</p><span v-if="b.button_text&&href(b)" class="banner-cta">{{b.button_text}} <q-icon name="arrow_outward"/></span></div>
    <span v-else-if="href(b)" class="banner-open" aria-hidden="true"><q-icon name="arrow_outward" size="18px"/></span>
   </component>
  </div>
  </TransitionGroup>
 </div>
 <div v-else class="banner-empty"><span>YANBAL</span><small>BELLEZA · HISTORIAS · INSPIRACIÓN</small></div>
 <div v-if="frames.length>1" class="banner-controls"><button type="button" class="banner-arrow" aria-label="Imagen anterior" @click="step(-1)"><q-icon name="chevron_left" size="23px"/></button><div class="banner-dots"><button v-for="(_,i) in frames" :key="i" type="button" :class="{active:index===i}" :aria-label="'Ver grupo '+(i+1)" :aria-pressed="index===i" @click="select(i)"/></div><span class="banner-counter">{{index+1}} / {{frames.length}}</span><button type="button" class="banner-arrow" aria-label="Imagen siguiente" @click="step(1)"><q-icon name="chevron_right" size="23px"/></button><button v-if="auto&&!reduced" type="button" class="banner-arrow" :aria-label="paused?'Reproducir carrusel':'Pausar carrusel'" @click="paused=!paused"><q-icon :name="paused?'play_arrow':'pause'" size="20px"/></button></div>
</section>
</template>
