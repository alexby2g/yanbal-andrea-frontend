<script setup>
import {ref,computed,watch,onUnmounted} from 'vue';
import {QIcon} from 'quasar';
const props=defineProps({src:{type:String,required:true},title:{type:String,required:true},message:{type:String,required:true},whatsapp:{type:String,default:''},social:{type:Boolean,default:false}});
const bucket='https://pub-3c61abc49eb24af0ab8ba6773d33680f.r2.dev';
const downloadUrl=computed(()=>{try{const u=new URL(props.src);if(u.origin!==bucket||u.username||u.password)return '';return '/media-compartir'+u.pathname;}catch{return '';}});
const supported=typeof navigator.share==='function'&&typeof navigator.canShare==='function';
const file=ref(null),loading=ref(false),status=ref(''),failed=ref(false);
let controller=null;
async function prepare(){
 controller?.abort();file.value=null;status.value='';failed.value=false;
 if(!supported||!downloadUrl.value)return;
 const own=new AbortController();controller=own;loading.value=true;
 try{
  const r=await fetch(downloadUrl.value,{signal:own.signal});
  if(!r.ok)throw Error('No se pudo cargar la foto.');
  const blob=await r.blob();
  if(!['image/jpeg','image/png','image/webp'].includes(blob.type)||blob.size>5*1024*1024)throw Error('Formato no compatible.');
  const ext=blob.type==='image/jpeg'?'jpg':blob.type.split('/')[1];
  const f=new File([blob],props.title.replace(/[^\p{L}\p{N} -]/gu,'').slice(0,90)+'.'+ext,{type:blob.type});
  if(!navigator.canShare({files:[f]}))throw Error('El dispositivo no admite compartir este archivo.');
  if(controller===own)file.value=f;
 }catch(e){if(controller===own&&e.name!=='AbortError')failed.value=true;}
 finally{if(controller===own)loading.value=false;}
}
watch([()=>props.src,()=>props.title],prepare,{immediate:true});
onUnmounted(()=>controller?.abort());
async function share(){
 if(!file.value)return;
 try{await navigator.share({files:[file.value],title:props.title,text:props.message});}
 catch(e){if(e.name!=='AbortError'){status.value=props.social?'No se pudo adjuntar automáticamente. Guarda la foto y súbela a la red social.':'No se pudo adjuntar automáticamente. Guarda la foto y adjúntala en WhatsApp.';failed.value=true;}}
}
</script>
<template>
<div class="photo-share-actions">
 <button v-if="supported&&!failed&&downloadUrl" type="button" class="outline full" :disabled="loading||!file" @click="share"><q-icon name="image" size="20px"/> {{loading?'Preparando fotografía…':'Compartir foto seleccionada'}}</button>
 <a v-else-if="downloadUrl" class="outline full" :href="downloadUrl" download><q-icon name="download" size="20px"/> {{social?'Descargar foto para publicar':'Guardar foto para WhatsApp'}}</a>
 <a v-else :href="src" class="outline full" target="_blank" rel="noopener noreferrer"><q-icon name="image" size="20px"/> Abrir fotografía</a>
 <small v-if="supported&&!failed&&downloadUrl">{{social?'Elige una aplicación compatible en el menú de compartir.':'Para adjuntar la foto real, elige WhatsApp y el contacto de Andrea en el menú de compartir.'}}</small>
 <small v-else>{{social?'Guarda la foto y adjúntala manualmente en la red social.':'Guarda la foto y adjúntala al chat de Andrea si quieres enviarla como archivo.'}}</small>
 <small v-if="status" role="status">{{status}}</small>
</div>
</template>
