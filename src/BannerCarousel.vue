<script setup>
import {computed,ref,watch,onMounted,onUnmounted} from 'vue';
import {QIcon} from 'quasar';
const props=defineProps({items:{type:Array,default:()=>[]},resolveLink:{type:Function,default:()=>''},variant:{type:String,default:'home'},auto:{type:Boolean,default:true}});
const emit=defineEmits(['navigate']);
const index=ref(0),paused=ref(false),hovered=ref(false),focused=ref(false),reduced=ref(false),visible=ref(true),tilt=ref({}),stage=ref(null);
const item=computed(()=>props.items[index.value]||props.items[0]);
const href=computed(()=>item.value?props.resolveLink(item.value):'');
const external=computed(()=>/^https:\/\//i.test(href.value||''));
let timer=null,mq=null,touch=null,suppressClick=0;
function step(delta){if(props.items.length<2)return;index.value=(index.value+delta+props.items.length)%props.items.length;reset();}
function select(i){index.value=i;reset();}
function reset(){tilt.value={};}
function pointer(e){if(e.pointerType!=='mouse'||reduced.value||!matchMedia('(hover:hover)').matches)return;const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilt.value={'--banner-rx':(-y*8)+'deg','--banner-ry':(x*9)+'deg','--banner-x':(x*7)+'px','--banner-y':(y*7)+'px'};}
function start(e){if(e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};else touch=null;}
function end(e){if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch.x,dy=t.clientY-touch.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){step(dx<0?1:-1);suppressClick=Date.now()+350;}touch=null;}
function link(e){if(Date.now()<suppressClick){e.preventDefault();return;}if(!href.value){e.preventDefault();return;}if(!external.value&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();emit('navigate',href.value);}}
function motion(){reduced.value=!!mq?.matches;}
function visibility(){visible.value=!document.hidden;}
function clear(){if(timer!==null){clearInterval(timer);timer=null;}}
function schedule(){clear();if(props.auto&&props.items.length>1&&!paused.value&&!hovered.value&&!focused.value&&!reduced.value&&visible.value)timer=setInterval(()=>step(1),6500);}
watch(()=>props.items.map(x=>x.id).join(','),()=>{index.value=0;reset();schedule();});
watch([paused,hovered,focused,reduced,visible,()=>props.auto],schedule);
onMounted(()=>{mq=matchMedia('(prefers-reduced-motion:reduce)');motion();mq.addEventListener?.('change',motion);document.addEventListener('visibilitychange',visibility);visibility();schedule();});
onUnmounted(()=>{clear();mq?.removeEventListener?.('change',motion);document.removeEventListener('visibilitychange',visibility);});
</script>
<template>
<section :class="['dynamic-banner','dynamic-banner-'+variant]" aria-label="Imágenes destacadas de campaña" @mouseenter="hovered=true" @mouseleave="hovered=false;reset()" @focusin="focused=true" @focusout="focused=$event.currentTarget.contains($event.relatedTarget)">
 <div v-if="item" ref="stage" class="banner-stage" :style="tilt" @pointermove="pointer" @pointerleave="reset" @touchstart.passive="start" @touchend.passive="end" @touchcancel="touch=null">
  <component :is="href?'a':'div'" :href="href||undefined" :target="external?'_blank':undefined" :rel="external?'noopener noreferrer':undefined" class="banner-visual" @click="link">
   <Transition name="banner-fade"><img :key="item.id+'-'+item.image_url" :class="{'bundled-banner':item.image_url.startsWith('/brand/')}" :src="item.image_url" :alt="item.alt_text" draggable="false" decoding="async"/></Transition>
   <div v-if="item.title||item.subtitle||item.button_text" class="banner-caption"><strong v-if="item.title">{{item.title}}</strong><p v-if="item.subtitle">{{item.subtitle}}</p><span v-if="item.button_text&&href" class="banner-cta">{{item.button_text}} <q-icon name="arrow_outward"/></span></div>
   <span v-else-if="href" class="banner-open" aria-label="Abrir novedad"><q-icon name="arrow_outward" size="21px"/></span>
  </component>
 </div>
 <div v-else class="banner-empty"><span>YANBAL</span><small>BELLEZA · HISTORIAS · INSPIRACIÓN</small></div>
 <div v-if="items.length>1" class="banner-controls"><button type="button" class="banner-arrow" aria-label="Imagen anterior" @click="step(-1)"><q-icon name="chevron_left" size="23px"/></button><div class="banner-dots"><button v-for="(b,i) in items" :key="b.id" type="button" :class="{active:index===i}" :aria-label="'Ver imagen '+(i+1)" :aria-pressed="index===i" @click="select(i)"/></div><span class="banner-counter">{{index+1}} / {{items.length}}</span><button type="button" class="banner-arrow" aria-label="Imagen siguiente" @click="step(1)"><q-icon name="chevron_right" size="23px"/></button><button v-if="auto&&!reduced" type="button" class="banner-arrow" :aria-label="paused?'Reproducir carrusel':'Pausar carrusel'" @click="paused=!paused"><q-icon :name="paused?'play_arrow':'pause'" size="20px"/></button></div>
</section>
</template>
