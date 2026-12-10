<script setup>
import {ref,computed,watch,nextTick} from 'vue';
import {QBtn,QIcon} from 'quasar';
const props=defineProps({images:{type:Array,required:true},title:{type:String,default:''}});
const current=ref(0),zoom=ref(1),stage=ref(null),thumbs=ref(null);
const active=computed(()=>props.images[current.value]||props.images[0]);
let touchStart=null,pinch=null,swiped=false;
function setZoom(value){zoom.value=Math.min(3,Math.max(1,Math.round(value*100)/100));if(zoom.value===1&&stage.value){stage.value.scrollLeft=0;stage.value.scrollTop=0;}}
function select(index){if(index<0||index>=props.images.length)return;current.value=index;setZoom(1);nextTick(()=>{const el=thumbs.value?.children[index];if(el)el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});});}
function change(delta){select((current.value+delta+props.images.length)%props.images.length);}
function dist(t){return Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);}
function startTouch(e){if(e.touches.length===2){pinch={distance:dist(e.touches),zoom:zoom.value};touchStart=null;swiped=true;}else if(e.touches.length===1){touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};swiped=false;}}
function moveTouch(e){if(e.touches.length===2&&pinch){if(e.cancelable)e.preventDefault();setZoom(pinch.zoom*dist(e.touches)/Math.max(1,pinch.distance));}}
function endTouch(e){if(pinch){if(e.touches.length===0)pinch=null;touchStart=null;return;}if(!touchStart||zoom.value!==1||e.touches.length)return;const t=e.changedTouches[0];if(t){const dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5&&props.images.length>1){swiped=true;change(dx<0?1:-1);}}touchStart=null;}
function keyboard(e){if(e.key==='ArrowRight'){e.preventDefault();change(1);}else if(e.key==='ArrowLeft'){e.preventDefault();change(-1);}else if(e.key==='+'||e.key==='='){e.preventDefault();setZoom(zoom.value+.5);}else if(e.key==='-'){e.preventDefault();setZoom(zoom.value-.5);}}
watch(()=>props.images,()=>{current.value=0;setZoom(1);});
</script>
<template>
<section class="photo-viewer" aria-label="Galería de imágenes" @keydown="keyboard">
 <div class="photo-stage-wrap">
  <div ref="stage" :class="['photo-stage',{zoomed:zoom>1}]" tabindex="0" aria-label="Imagen ampliable" @touchstart="startTouch" @touchmove="moveTouch" @touchend="endTouch" @touchcancel="touchStart=null;pinch=null" @dblclick="setZoom(zoom>1?1:2)">
   <img :key="active" :src="active" :alt="title+' — foto '+(current+1)" :style="zoom>1?{width:(zoom*100)+'%',maxWidth:'none',maxHeight:'none'}:{}" draggable="false"/>
  </div>
  <template v-if="images.length>1&&zoom===1"><q-btn class="photo-prev" round unelevated icon="chevron_left" aria-label="Foto anterior" @click="change(-1)"/><q-btn class="photo-next" round unelevated icon="chevron_right" aria-label="Foto siguiente" @click="change(1)"/></template>
 </div>
 <div class="photo-controls"><span aria-live="polite">{{current+1}} / {{images.length}}</span><div><q-btn flat round dense icon="zoom_out" aria-label="Reducir imagen" :disable="zoom<=1" @click="setZoom(zoom-.5)"/><button class="photo-zoom-label" aria-label="Restablecer zoom" @click="setZoom(1)">{{Math.round(zoom*100)}}%</button><q-btn flat round dense icon="zoom_in" aria-label="Ampliar imagen" :disable="zoom>=3" @click="setZoom(zoom+.5)"/></div><span class="photo-hint">Desliza o amplía</span></div>
 <div v-if="images.length>1" ref="thumbs" class="photo-thumbs"><button v-for="(url,i) in images" :key="url+i" :class="{active:i===current}" :aria-label="'Ver fotografía '+(i+1)" :aria-pressed="i===current" @click="select(i)"><img :src="url" :alt="'Miniatura '+(i+1)" loading="lazy"/></button></div>
</section>
</template>
