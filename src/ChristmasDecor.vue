<script setup>
import {computed} from 'vue';
const props=defineProps({season:Object,motion:Boolean,compact:Boolean});
const level=computed(()=>['subtle','balanced','festive'].includes(props.season?.decor_level)?props.season.decor_level:'balanced');
const ornaments=computed(()=>level.value==='subtle'?5:level.value==='festive'?15:11);
const sparkles=computed(()=>level.value==='subtle'?8:level.value==='festive'?24:14);
const activeMotion=computed(()=>props.motion&&props.season?.motion!==false);
const backdrop=computed(()=>{const s=props.season?.background;try{const u=new URL(s);if(u.origin==='https://pub-3c61abc49eb24af0ab8ba6773d33680f.r2.dev')return 'url("'+u.href.replace(/["\\]/g,'')+'")';}catch{}return 'url("/christmas/room.svg")';});
function ornament(i){return { '--hang':(i%3===0?12:i%3===1?3:18)+'px','--swing':(i%4)*-.8+'s','--orn-size':(i%3===0?'.86':i%3===1?'1':'.9')};}
function sparkle(i){return {left:((i*37+9)%100)+'%',top:((i*53+11)%100)+'%','--delay':(-i*.73)+'s','--size':(i%3+2)+'px'};}
</script>
<template><div class="christmas-decor" :class="['christmas-'+level,{'christmas-moving':activeMotion,'christmas-compact':compact}]" aria-hidden="true">
 <div v-if="season.decor_background!==false" class="christmas-room" :style="{'--christmas-room':backdrop}"/>
 <div v-if="season.decor_candy!==false" class="christmas-top"><div class="christmas-top-thread"/><div v-for="i in ornaments" :key="i" class="christmas-hanging" :style="ornament(i)"><img :src="i%3===0?'/christmas/bauble.svg':'/christmas/candy.svg'" alt="" draggable="false"/></div></div>
 <div v-if="season.decor_garland!==false" class="christmas-edge christmas-left"><div class="christmas-edge-light"/></div><div v-if="season.decor_garland!==false" class="christmas-edge christmas-right"><div class="christmas-edge-light"/></div>
 <div v-if="season.decor_lights!==false&&!compact" class="christmas-sparks"><i v-for="i in sparkles" :key="i" :style="sparkle(i)"/></div>
</div></template>