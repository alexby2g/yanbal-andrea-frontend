<script setup>
import {computed,ref,watch,onMounted,onUnmounted} from 'vue';
import {QIcon} from 'quasar';
const props=defineProps({items:{type:Array,default:()=>[]},resolveLink:{type:Function,default:()=>''},variant:{type:String,default:'home'},auto:{type:Boolean,default:true},motion:{type:Boolean,default:true}});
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
const peek=computed(()=>{
 if(props.variant==='preview'||frame.value?.wide||frames.value.length<2||cards.value.length!==capacity.value)return null;
 const next=frames.value[(index.value+1)%frames.value.length];
 if(!next||next.wide)return null;
 return next.items.find(x=>!cards.value.some(y=>y.id===x.id))||null;
});
const dragging=ref(false),dragX=ref(0),direction=ref(1);
const canSlide=computed(()=>frames.value.length>1);
let timer=null,mq=null,mobileQuery=null,gesture=null,suppressClick=0;
function reset(id){if(id===undefined)tilts.value={};else delete tilts.value[id];}
function step(delta){if(!canSlide.value)return;direction.value=delta<0?-1:1;index.value=(index.value+delta+frames.value.length)%frames.value.length;reset();}
function select(i){direction.value=i<index.value?-1:1;index.value=i;reset();}
function pointer(e,item){if(!props.motion||gesture||dragging.value||e.pointerType!=='mouse'||reduced.value||!matchMedia('(hover:hover)').matches)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilts.value[item.id]={'--banner-rx':(-y*9)+'deg','--banner-ry':(x*11)+'deg','--banner-x':(x*6)+'px','--banner-y':(y*6)+'px'};}
function startDrag(e){
 if(!canSlide.value||!e.isPrimary||e.button!==0||e.target.closest('button'))return;
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,kind:e.pointerType,active:false};
}
function moveDrag(e){
 if(!gesture||gesture.id!==e.pointerId)return;
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
 if(!gesture.active){
  if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)*1.15){gesture=null;return;}
  if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(dy)*1.25)return;
  gesture.active=true;dragging.value=true;reset();
  try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}
 }
 if(e.cancelable)e.preventDefault();
 const width=e.currentTarget.clientWidth;
 dragX.value=Math.max(-width*.28,Math.min(width*.28,dx*.72));
}
function finishDrag(e,cancel=false){
 if(!gesture||gesture.id!==e.pointerId)return;
 const g=gesture;gesture=null;
 if(g.active){
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  suppressClick=Date.now()+450;
  if(!cancel&&Math.abs(dx)>Math.min(70,e.currentTarget.clientWidth*.14)&&Math.abs(dx)>Math.abs(dy)*1.1)step(dx<0?1:-1);
  try{if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);}catch{}
 }
 dragging.value=false;dragX.value=0;schedule();
}
function blockDragClick(e){if(Date.now()<suppressClick){e.preventDefault();e.stopPropagation();}}
function keyNav(e){if(e.target.closest('button,input,select,textarea'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}}
function href(b){return props.resolveLink(b)||'';}
function external(b){return /^https:\/\//i.test(href(b));}
function link(e,b){const h=href(b);if(Date.now()<suppressClick||!h){e.preventDefault();return;}if(!external(b)&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();emit('navigate',h);}}
function motion(){reduced.value=!!mq?.matches;}
function resize(){small.value=!!mobileQuery?.matches;}
function visibility(){visible.value=!document.hidden;}
function clear(){if(timer!==null){clearInterval(timer);timer=null;}}
function schedule(){clear();if(props.auto&&frames.value.length>1&&!paused.value&&!hovered.value&&!focused.value&&!dragging.value&&!reduced.value&&visible.value)timer=setInterval(()=>step(1),6500);}
watch(()=>frames.value.map(f=>f.items.map(x=>x.id).join(',')).join('|'),()=>{index.value=0;reset();schedule();});
watch([paused,hovered,focused,dragging,reduced,visible,()=>props.auto],schedule);
onMounted(()=>{mq=matchMedia('(prefers-reduced-motion:reduce)');mobileQuery=matchMedia('(max-width: 520px)');motion();resize();mq.addEventListener?.('change',motion);mobileQuery.addEventListener?.('change',resize);document.addEventListener('visibilitychange',visibility);visibility();schedule();});
onUnmounted(()=>{clear();mq?.removeEventListener?.('change',motion);mobileQuery?.removeEventListener?.('change',resize);document.removeEventListener('visibilitychange',visibility);});
</script>
<template>
<section :class="['dynamic-banner','dynamic-banner-'+variant,{'no-banner-motion':!motion}]" aria-label="Escaparate de campaña" @keydown="keyNav" @mouseenter="hovered=true" @mouseleave="hovered=false;reset()" @focusin="focused=true" @focusout="focused=$event.currentTarget.contains($event.relatedTarget)">
 <div v-if="frame" class="showcase-window">
 <div :class="['showcase-viewport',{'can-slide':canSlide,'is-dragging':dragging}]" @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="finishDrag($event)" @pointercancel="finishDrag($event,true)" @lostpointercapture="finishDrag($event,true)" @pointerleave="gesture&&!gesture.active&&(gesture=null)" @click.capture="blockDragClick" @dragstart.prevent>
 <div :class="['showcase-stage',{'showcase-wide':frame.wide,'showcase-has-peek':!!peek}]" :style="{'--slots':cards.length,'--showcase-direction':direction,'--showcase-drag':dragX+'px'}">
  <TransitionGroup name="showcase-shift">
  <div v-for="(b,i) in cards" :key="b.id" :class="['showcase-slot',{'showcase-center':cards.length===3&&i===1}]" :style="tilts[b.id]" @pointermove="pointer($event,b)" @pointerleave="reset(b.id)">
   <component :is="href(b)?'a':'div'" :href="href(b)||undefined" :target="external(b)?'_blank':undefined" :rel="external(b)?'noopener noreferrer':undefined" class="banner-visual" @click="link($event,b)">
    <img :key="b.image_url" :class="{'bundled-banner':b.image_url?.startsWith('/brand/')}" :src="b.image_url" :alt="b.alt_text" draggable="false" decoding="async" :loading="variant==='home'?'eager':'lazy'"/>
    <div v-if="b.title||b.subtitle||(b.button_text&&href(b))" class="banner-caption"><strong v-if="b.title">{{b.title}}</strong><p v-if="b.subtitle">{{b.subtitle}}</p><span v-if="b.button_text&&href(b)" class="banner-cta">{{b.button_text}} <q-icon name="arrow_outward"/></span></div>
    <span v-else-if="href(b)" class="banner-open" aria-hidden="true"><q-icon name="arrow_outward" size="18px"/></span>
   </component>
  </div>
  </TransitionGroup>
  <div v-if="peek" class="showcase-peek" aria-hidden="true"><div class="showcase-peek-card"><img :src="peek.image_url" alt="" draggable="false" loading="lazy" decoding="async"/></div></div>
 </div></div>
 <template v-if="canSlide">
  <button type="button" class="showcase-float showcase-prev" aria-label="Deslizar a la izquierda" @click="step(-1)" @pointerdown.stop><q-icon name="chevron_left" size="27px"/></button>
  <button type="button" class="showcase-float showcase-next" aria-label="Deslizar a la derecha" @click="step(1)" @pointerdown.stop><q-icon name="chevron_right" size="27px"/></button>
 </template>
 </div>
 <div v-else class="banner-empty"><span>YANBAL</span><small>BELLEZA · HISTORIAS · INSPIRACIÓN</small></div>
 <div v-if="frames.length>1" class="banner-controls"><div class="banner-dots"><button v-for="(_,i) in frames" :key="i" type="button" :class="{active:index===i}" :aria-label="'Ver grupo '+(i+1)" :aria-pressed="index===i" @click="select(i)"/></div><span class="banner-counter">{{index+1}} / {{frames.length}}</span><button v-if="auto&&!reduced" type="button" class="banner-arrow" :aria-label="paused?'Reproducir carrusel':'Pausar carrusel'" @click="paused=!paused"><q-icon :name="paused?'play_arrow':'pause'" size="20px"/></button></div>
</section>
</template>
