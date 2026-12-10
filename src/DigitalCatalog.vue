<script setup>
import {ref,computed,watch,onMounted,onUnmounted,nextTick} from 'vue';
import {QIcon} from 'quasar';
const props=defineProps({items:{type:Array,default:()=>[]},brand:{type:String,default:'Yanbal con Andrea'},logo:{type:String,default:'/brand/yanbal.webp'},tagline:{type:String,default:''},accent:{type:String,default:'#c64d32'},dark:{type:String,default:'#4a2c26'},background:{type:String,default:'#fdfaf6'},preview:Boolean,contact:{type:Function,default:()=>''},saved:{type:Function,default:()=>false}});
const emit=defineEmits(['open','save']);
const root=ref(null),viewport=ref(null),index=ref(0),direction=ref(1),zoom=ref(1),category=ref('Todas'),mobile=ref(false),full=ref(false),message=ref(''),printing=ref(false);
const categories=computed(()=>['Todas',...new Set(props.items.map(p=>p.category).filter(Boolean))]);
const products=computed(()=>props.items.filter(p=>category.value==='Todas'||p.category===category.value));
const pages=computed(()=>[{key:'cover',cover:true},...products.value.map(p=>({key:String(p.id),post:p})),{key:'end',end:true}]);
const count=computed(()=>pages.value.length);
const spreads=computed(()=>{const result=[[pages.value[0]]];const middle=pages.value.slice(1,-1);const n=mobile.value?1:2;for(let i=0;i<middle.length;i+=n)result.push(middle.slice(i,i+n));result.push([pages.value[count.value-1]]);return result;});
const spread=computed(()=>spreads.value[Math.min(index.value,spreads.value.length-1)]||[]);
const currentLabel=computed(()=>spread.value[0]?.cover?'Portada':spread.value[0]?.end?'Contraportada':spread.value.map(p=>products.value.findIndex(x=>String(x.id)===p.key)+1).join('–'));
const pageOptions=computed(()=>spreads.value.map((s,i)=>({i,label:s[0].cover?'Portada':s[0].end?'Contraportada':s.map(p=>p.post.title).join(' / ')})));
const theme=computed(()=>({'--mag-accent':props.accent,'--mag-dark':props.dark,'--mag-bg':props.background}));
function resetScroll(){nextTick(()=>{if(viewport.value){viewport.value.scrollLeft=0;viewport.value.scrollTop=0;}});}
function select(i){const n=Math.max(0,Math.min(spreads.value.length-1,Number(i)||0));if(n===index.value)return;direction.value=n>index.value?1:-1;index.value=n;zoom.value=1;resetScroll();}
function step(d){select(index.value+d);}
function setZoom(v){zoom.value=Math.max(1,Math.min(2,Math.round(v*100)/100));if(zoom.value===1)resetScroll();}
watch(category,()=>{index.value=0;zoom.value=1;resetScroll();});
watch(categories,v=>{if(!v.includes(category.value))category.value='Todas';});
watch(()=>props.items.map(p=>p.id).join(','),()=>{index.value=Math.min(index.value,spreads.value.length-1);});
let mq,gesture=null;
function resize(){const old=spread.value.find(x=>x.post)?.key;mobile.value=mq.matches;if(old){const n=spreads.value.findIndex(s=>s.some(x=>x.key===old));index.value=n<0?0:n;}else index.value=Math.min(index.value,spreads.value.length-1);}
function touchStart(e){if(zoom.value!==1||e.touches.length!==1||e.target.closest('button,a,select'))return;gesture={x:e.touches[0].clientX,y:e.touches[0].clientY};}
function touchEnd(e){if(!gesture)return;const t=e.changedTouches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;gesture=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)step(dx<0?1:-1);}
function keys(e){if(e.target.closest('button,a,select,input,textarea'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}if(e.key==='Home'){e.preventDefault();select(0);}if(e.key==='End'){e.preventDefault();select(spreads.value.length-1);}}
function fullChanged(){full.value=document.fullscreenElement===root.value;}
async function toggleFull(){message.value='';if(full.value){try{await document.exitFullscreen();}catch{}return;}if(!root.value?.requestFullscreen){message.value='Este navegador no permite pantalla completa. Puedes usar el zoom de la revista.';return;}try{await root.value.requestFullscreen();}catch{message.value='No se pudo abrir la pantalla completa en este navegador.';}}
async function share(){const link=location.origin+'/revista';message.value='';try{if(navigator.share)await navigator.share({title:props.brand+' · Revista digital',url:link});else if(navigator.clipboard) {await navigator.clipboard.writeText(link);message.value='Enlace de la revista copiado.';}else message.value=link;}catch(e){if(e.name!=='AbortError')message.value='Comparte este enlace: '+link;}}
async function printCatalog(){if(printing.value)return;printing.value=true;message.value='Preparando páginas para imprimir…';await nextTick();const images=Array.from(document.querySelectorAll('.mag-print img'));await Promise.race([Promise.all(images.map(im=>im.decode?.().catch(()=>{})||Promise.resolve())),new Promise(resolve=>setTimeout(resolve,8000))]);message.value='';if(document.fullscreenElement){try{await document.exitFullscreen();}catch{}}window.print();printing.value=false;}
onMounted(()=>{mq=matchMedia('(max-width: 700px)');resize();mq.addEventListener?.('change',resize);document.addEventListener('fullscreenchange',fullChanged);});
onUnmounted(()=>{mq?.removeEventListener?.('change',resize);document.removeEventListener('fullscreenchange',fullChanged);if(document.fullscreenElement===root.value)document.exitFullscreen().catch(()=>{});});
</script>
<template>
<section ref="root" class="magazine-reader" :class="{'mag-preview':preview}" :style="theme" aria-label="Revista digital interactiva" @keydown="keys">
 <div class="mag-toolbar"><div class="mag-toolbar-title"><q-icon name="auto_stories" size="25px"/><div><strong>Revista digital</strong><small>{{products.length}} productos · {{category}}</small></div></div><div class="mag-tools">
 <select v-model="category" aria-label="Filtrar revista por categoría"><option v-for="c in categories" :key="c">{{c}}</option></select>
 <button type="button" class="mag-tool" :disabled="zoom<=1" aria-label="Reducir zoom" @click="setZoom(zoom-.25)"><q-icon name="zoom_out" size="22px"/></button><span class="mag-zoom">{{Math.round(zoom*100)}}%</span><button type="button" class="mag-tool" :disabled="zoom>=2" aria-label="Aumentar zoom" @click="setZoom(zoom+.25)"><q-icon name="zoom_in" size="22px"/></button>
 <button v-if="!preview" type="button" class="mag-tool" :aria-label="full?'Salir de pantalla completa':'Pantalla completa'" @click="toggleFull"><q-icon :name="full?'fullscreen_exit':'fullscreen'" size="23px"/></button>
 <button v-if="!preview" type="button" class="mag-tool" aria-label="Compartir revista" @click="share"><q-icon name="share" size="21px"/></button>
 <button v-if="!preview" type="button" class="mag-tool mag-print-button" aria-label="Imprimir o guardar PDF" :disabled="printing" @click="printCatalog"><q-icon name="picture_as_pdf" size="21px"/><span>PDF</span></button>
 </div></div>
 <p v-if="message" class="mag-message" role="status">{{message}}</p>
 <div class="mag-stage" :style="{'--mag-direction':direction}">
 <div ref="viewport" class="mag-viewport" tabindex="0" aria-label="Páginas. Usa flechas del teclado o desliza." :class="{'mag-zoomed':zoom>1}" @touchstart.passive="touchStart" @touchend.passive="touchEnd" @touchcancel="gesture=null">
 <div class="mag-size" :style="{width:(zoom*100)+'%'}">
 <Transition name="mag-turn" mode="out-in">
 <div :key="spread.map(p=>p.key).join('-')" class="mag-spread" :class="{'mag-single':spread.length===1}">
 <article v-for="page in spread" :key="page.key" class="mag-page" :class="{'mag-cover':page.cover,'mag-end':page.end}">
  <template v-if="page.cover"><div class="mag-cover-brand"><img :src="logo" :alt="brand"/><span>{{brand}}</span></div><div class="mag-cover-content"><span class="mag-overline">UNA COLECCIÓN PARA TI</span><h2>Belleza que<br>inspira.</h2><p>{{tagline||'Descubre tus productos favoritos'}}</p><div class="mag-cover-images"><img v-for="p in products.filter(p=>p.image_url).slice(0,3)" :key="p.id" :src="p.image_url" :alt="p.title"/></div><button v-if="products.length" type="button" class="mag-cover-cta" @click="step(1)">Explorar colección <q-icon name="arrow_forward"/></button><p v-else>Pronto compartiremos nuevas publicaciones.</p></div><small>CATÁLOGO DE CONSULTA · SIN PRECIOS</small></template>
  <template v-else-if="page.end"><span class="mag-overline">ESTAMOS PARA TI</span><h2>Encuentra tu esencia.</h2><p>Consulta disponibilidad y conoce más sobre tus favoritos directamente con Andrea.</p><a v-if="!preview&&contact()" :href="contact()" target="_blank" rel="noopener noreferrer" class="mag-primary">Conversar por WhatsApp <q-icon name="chat"/></a><button type="button" class="mag-outline" @click="select(0)">Volver a la portada</button><small>{{brand}}</small></template>
  <template v-else><div class="mag-page-top"><span>{{page.post.category}}</span><q-icon v-if="page.post.video_url" name="play_circle" size="20px" title="Incluye video en la ficha"/></div><div class="mag-product-photo"><img v-if="page.post.image_url" :src="page.post.image_url" :alt="page.post.title" draggable="false"/><q-icon v-else name="image" size="45px"/></div><div class="mag-product-copy"><h3>{{page.post.title}}</h3><p>Descubre más detalles y disponibilidad.</p><div v-if="!preview" class="mag-product-actions"><a class="mag-outline" :href="'/producto/'+page.post.id" @click.prevent="emit('open',page.post)">Ver producto <q-icon name="arrow_outward"/></a><a v-if="contact(page.post)" class="mag-primary" :href="contact(page.post)" :data-analytics-product="page.post.id" target="_blank" rel="noopener noreferrer">Consultar <q-icon name="chat"/></a><button type="button" class="mag-favorite" :aria-pressed="saved(page.post)" :aria-label="saved(page.post)?'Quitar de mi lista':'Añadir a mi lista'" @click="emit('save',page.post)"><q-icon :name="saved(page.post)?'favorite':'favorite_border'" size="23px"/></button></div></div><div class="mag-page-foot"><span>{{brand}}</span><span>{{products.findIndex(p=>p.id===page.post.id)+1}}</span></div></template>
 </article></div></Transition></div></div>
 <button type="button" class="mag-arrow mag-prev" :disabled="index===0" aria-label="Página anterior" @click="step(-1)"><q-icon name="chevron_left" size="30px"/></button><button type="button" class="mag-arrow mag-next" :disabled="index>=spreads.length-1" aria-label="Página siguiente" @click="step(1)"><q-icon name="chevron_right" size="30px"/></button>
 </div>
 <div class="mag-bottom"><span aria-live="polite">{{currentLabel}} · {{index+1}} / {{spreads.length}}</span><input type="range" min="0" :max="spreads.length-1" :value="index" aria-label="Ir a una página" @input="select($event.target.value)"/><select :value="index" aria-label="Seleccionar página" @change="select($event.target.value)"><option v-for="p in pageOptions" :key="p.i" :value="p.i">{{p.label}}</option></select></div>
 <p class="mag-hint">Desliza lateralmente o usa las flechas para cambiar de página. El catálogo se actualiza con las publicaciones visibles.</p>
 <Teleport to="body"><div v-if="printing" class="mag-print"><header><img :src="logo" :alt="brand"/><h1>{{brand}} · Catálogo digital</h1><p>{{category}} · Consulta disponibilidad directamente con Andrea.</p></header><div class="mag-print-grid"><article v-for="p in products" :key="p.id"><img v-if="p.image_url" :src="p.image_url" :alt="p.title"/><small>{{p.category}}</small><h2>{{p.title}}</h2><p><a :href="'https://yambalcontigo.vercel.app/producto/'+p.id">Ver producto</a></p></article></div><footer>https://yambalcontigo.vercel.app/revista · Catálogo de consulta</footer></div></Teleport>
</section>
</template>