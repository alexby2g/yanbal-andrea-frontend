<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { QBtn, QIcon } from 'quasar';
const props=defineProps({request:{type:Function,required:true},api:{type:String,required:true},productId:{type:String,default:''},products:{type:Array,default:()=>[]},home:Boolean});
const items=ref([]),stats=ref({count:0,average:null}),page=ref(1),pageSize=ref(12),loading=ref(true),error=ref(''),showForm=ref(false),sending=ref(false),feedback=ref(''),formError=ref(''),track=ref(null),fileInput=ref(null),photo=ref(null),photoUrl=ref('');
const form=reactive({display_name:'',rating:0,comment:'',product_id:props.productId,consent:false,photo_consent:false,website:''});
const choices=computed(()=>props.products.filter(p=>p.kind==='product'||p.kind==='promotion'));
const pages=computed(()=>Math.max(1,Math.ceil(stats.value.count/pageSize.value)));
let alive=true,seq=0;
async function load(p=1){const s=++seq;loading.value=true;error.value='';try{
 const q=new URLSearchParams({page:String(p)});if(props.productId)q.set('product_id',props.productId);
 const data=await props.request('/api/testimonials?'+q);
 if(!alive||s!==seq)return;items.value=data.items;stats.value=data.stats;page.value=data.page;pageSize.value=data.page_size;
 await nextTick();if(track.value)track.value.scrollLeft=0;
 }catch(e){if(alive&&s===seq)error.value=e.message;}finally{if(alive&&s===seq)loading.value=false;}}
function scroll(dir){track.value?.scrollBy({left:dir*Math.max(240,track.value.clientWidth*.85),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
function clearPhoto(){if(photoUrl.value)URL.revokeObjectURL(photoUrl.value);photo.value=null;photoUrl.value='';form.photo_consent=false;if(fileInput.value)fileInput.value.value='';}
function choosePhoto(e){const f=e.target.files?.[0];clearPhoto();formError.value='';if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>1048576){formError.value='Elige una imagen JPG, PNG o WebP de hasta 1 MB.';return;}photo.value=f;photoUrl.value=URL.createObjectURL(f);}
async function submit(){if(sending.value)return;feedback.value='';formError.value='';
 if(form.display_name.trim().length<2||form.comment.trim().length<10||!form.rating||!form.consent||(photo.value&&!form.photo_consent)){formError.value='Completa los campos y las autorizaciones requeridas.';return;}
 const data=new FormData();for(const [k,v] of Object.entries(form))data.append(k,String(v));if(photo.value)data.append('photo',photo.value);
 sending.value=true;try{const r=await props.request('/api/testimonials',{method:'POST',body:data});if(!alive)return;feedback.value=r.message;Object.assign(form,{display_name:'',rating:0,comment:'',product_id:props.productId,consent:false,photo_consent:false,website:''});clearPhoto();showForm.value=false;}catch(e){if(alive)formError.value=e.message;}finally{if(alive)sending.value=false;}}
onMounted(()=>load());onUnmounted(()=>{alive=false;if(photoUrl.value)URL.revokeObjectURL(photoUrl.value);});
</script>
<template>
<section :class="['reviews-section',{'wrap':home}]" aria-label="Opiniones de clientes">
 <div class="reviews-heading"><div><span class="eyebrow">EXPERIENCIAS REALES</span><h2>{{home?'La belleza de compartir':'Opiniones de este producto'}}</h2><p>{{home?'Conoce las experiencias de quienes comparten su opinión con Andrea.':'Comparte tu experiencia con este producto.'}}</p></div><q-btn outline no-caps icon="rate_review" :label="showForm?'Cerrar formulario':'Escribir una opinión'" :aria-expanded="showForm" @click="showForm=!showForm;feedback='';formError=''"/></div>
 <p v-if="feedback" class="review-success" role="status">{{feedback}}</p>
 <div v-if="stats.count" class="reviews-rating"><span class="review-stars" aria-hidden="true">★</span><strong>{{Number(stats.average).toFixed(1)}} / 5</strong><span>· {{stats.count}} {{stats.count===1?'opinión aprobada':'opiniones aprobadas'}}</span></div>
 <p v-if="loading" role="status">Cargando opiniones…</p>
 <p v-else-if="error" role="alert">{{error}} <button type="button" class="review-text-button" @click="load(page)">Reintentar</button></p>
 <p v-else-if="!items.length" class="reviews-empty">Aún no hay opiniones publicadas. ¡Tu experiencia puede ser la primera!</p>
 <template v-else><div v-if="items.length>1" class="review-carousel-controls"><q-btn flat round dense icon="chevron_left" aria-label="Opiniones anteriores" @click="scroll(-1)"/><q-btn flat round dense icon="chevron_right" aria-label="Opiniones siguientes" @click="scroll(1)"/></div>
 <div ref="track" class="reviews-track" tabindex="0" aria-label="Carrusel de opiniones">
  <article v-for="r in items" :key="r.id" class="review-card">
   <span v-if="r.featured" class="review-featured">✦ Destacada</span>
   <span class="review-stars" :aria-label="r.rating+' de 5 estrellas'">{{'★'.repeat(r.rating)}}<span class="review-star-empty">{{'☆'.repeat(5-r.rating)}}</span></span>
   <p class="review-quote">“{{r.comment}}”</p><img v-if="r.has_photo" class="review-photo" :src="api+'/api/testimonials/'+r.id+'/photo'" alt="Fotografía compartida por el cliente" loading="lazy">
   <div class="review-author"><span class="review-initial" aria-hidden="true">{{r.display_name.charAt(0).toUpperCase()}}</span><div><strong>{{r.display_name}}</strong><a v-if="r.product_title" :href="'/producto/'+r.product_id">{{r.product_title}}</a><small v-else>Experiencia con Andrea</small></div></div>
  </article>
 </div><div v-if="pages>1" class="review-pagination"><q-btn outline no-caps label="Anterior" :disable="page<=1||loading" @click="load(page-1)"/><span>Página {{page}} de {{pages}}</span><q-btn outline no-caps label="Siguiente" :disable="page>=pages||loading" @click="load(page+1)"/></div></template>
 <form v-if="showForm" class="reviews-form" @submit.prevent="submit">
  <h3>Cuéntanos tu experiencia</h3><p>Andrea revisará tu opinión antes de publicarla. No incluyas datos de contacto, precios ni información personal de terceros.</p>
  <label>Nombre público o iniciales<input v-model="form.display_name" required minlength="2" maxlength="60" autocomplete="off" placeholder="Cómo quieres aparecer"></label>
  <label v-if="!productId">Producto (opcional)<select v-model="form.product_id"><option value="">Atención de Andrea en general</option><option v-for="p in choices" :key="p.id" :value="String(p.id)">{{p.title}}</option></select></label>
  <fieldset class="review-rating-input"><legend>Tu valoración *</legend><div><label v-for="n in 5" :key="n" :class="{selected:n<=form.rating}"><input v-model="form.rating" type="radio" name="rating" :value="n" required><span aria-hidden="true">★</span><span class="review-sr">{{n}} {{n===1?'estrella':'estrellas'}}</span></label></div></fieldset>
  <label>Comentario<textarea v-model="form.comment" required minlength="10" maxlength="800" rows="4" placeholder="¿Cómo fue tu experiencia?"/></label>
  <small>{{form.comment.length}} / 800 caracteres</small>
  <label>Fotografía opcional (máx. 1 MB)<input ref="fileInput" type="file" accept="image/jpeg,image/png,image/webp" @change="choosePhoto"></label>
  <div v-if="photo" class="review-upload-preview"><img :src="photoUrl" alt="Vista previa de tu fotografía"><q-btn flat no-caps label="Quitar foto" @click="clearPhoto"/></div>
  <label class="review-check"><input v-model="form.consent" required type="checkbox"><span>Autorizo la publicación de mi nombre público, valoración y comentario una vez aprobados.</span></label>
  <label v-if="photo" class="review-check"><input v-model="form.photo_consent" required type="checkbox"><span>Autorizo publicar esta fotografía y confirmo que tengo permiso de las personas que aparecen en ella.</span></label>
  <div class="review-honeypot" aria-hidden="true"><label>Sitio web<input v-model="form.website" tabindex="-1" autocomplete="off"></label></div>
  <p v-if="formError" role="alert" class="review-error">{{formError}}</p>
  <q-btn color="primary" unelevated no-caps type="submit" icon="send" label="Enviar para revisión" :loading="sending"/>
 </form>
</section>
</template>
