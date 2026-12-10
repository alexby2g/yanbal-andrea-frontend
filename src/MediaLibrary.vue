<script setup>
import {ref,computed,onMounted,onUnmounted} from 'vue';
import {QBtn,QIcon,QLinearProgress} from 'quasar';
const props=defineProps({request:{type:Function,required:true},mode:{type:String,default:'all'}});
const emit=defineEmits(['select','working']);
const rows=ref([]),loading=ref(false),busy=ref(false),error=ref(''),notice=ref(''),search=ref(''),filter=ref('all'),input=ref(null),optimize=ref(true),page=ref(1),preview=ref(null);
const visible=computed(()=>rows.value.filter(x=>(props.mode==='all'?(filter.value==='all'||x.kind===filter.value):x.kind===props.mode)&&x.title.toLowerCase().includes(search.value.trim().toLowerCase())));
const pageCount=computed(()=>Math.max(1,Math.ceil(visible.value.length/24)));
const shown=computed(()=>visible.value.slice((Math.min(page.value,pageCount.value)-1)*24,Math.min(page.value,pageCount.value)*24));
let alive=true;
async function load(){loading.value=true;error.value='';try{rows.value=await props.request('/api/admin/media',{},true);}catch(e){error.value=e.message;}finally{loading.value=false;}}
async function optimizeImage(file){
 if(!optimize.value||!file.type.startsWith('image/'))return file;
 let bitmap;
 try{
  bitmap=await createImageBitmap(file);const ratio=Math.min(1,1600/Math.max(bitmap.width,bitmap.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(bitmap.width*ratio));c.height=Math.max(1,Math.round(bitmap.height*ratio));c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);
  const blob=await new Promise(resolve=>c.toBlob(resolve,'image/webp',.9));
  return blob&&blob.type==='image/webp'&&blob.size<file.size?new File([blob],file.name.replace(/\.[^.]+$/,'.webp'),{type:blob.type}):file;
 }catch{return file;}finally{bitmap?.close();}
}
async function upload(e){
 const files=Array.from(e.target.files||[]);e.target.value='';if(!files.length||busy.value)return;
 busy.value=true;emit('working',true);error.value='';notice.value='';let ok=0,errors=[];
 try{
  for(const original of files.slice(0,10)){
   if(!alive)break;
   try{
    const video=['video/mp4','video/webm'].includes(original.type);
    if(!video&&!['image/jpeg','image/png','image/webp'].includes(original.type))throw Error('Formato no compatible.');
    if(props.mode!=='all'&&props.mode!==(video?'video':'image'))throw Error('Tipo de archivo incorrecto.');
    if(original.size>25*1024*1024)throw Error('Máximo 25 MB por archivo.');
    const file=video?original:await optimizeImage(original);
    if(!video&&file.size>5*1024*1024)throw Error('Máximo 5 MB por imagen.');
    const body=new FormData();body.append('title',original.name.replace(/\.[^.]+$/,'').replace(/[-_]/g,' ').slice(0,150)||'Multimedia');body.append('media',file);
    const row=await props.request('/api/admin/media',{method:'POST',body},true);rows.value.unshift(row);ok++;
   }catch(e){errors.push(original.name+': '+e.message);if(/sesión/.test(e.message))break;}
  }
  notice.value=ok+' archivo(s) guardados.'+(files.length>10?' Selecciona los restantes en otro lote.':'');error.value=errors.join(' | ');page.value=1;
 }finally{busy.value=false;emit('working',false);}
}
async function remove(row){if(busy.value||!confirm('¿Eliminar este archivo de la biblioteca? Las copias ya publicadas se conservan.'))return;busy.value=true;emit('working',true);error.value='';try{await props.request('/api/admin/media',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:row.key})},true);rows.value=rows.value.filter(x=>x.key!==row.key);notice.value='Archivo eliminado.';}catch(e){error.value=e.message;}finally{busy.value=false;emit('working',false);}}
const accept=computed(()=>props.mode==='image'?'image/jpeg,image/png,image/webp':props.mode==='video'?'video/mp4,video/webm':'image/jpeg,image/png,image/webp,video/mp4,video/webm');
onMounted(load);onUnmounted(()=>{alive=false;emit('working',false);});
</script>
<template>
<section class="media-library"><div class="media-library-head"><div><h3>{{mode==='all'?'Tus archivos multimedia':mode==='image'?'Seleccionar imágenes':'Seleccionar video'}}</h3><p>Archivos nuevos y contenido que ya utilizas en la web.</p></div><q-btn outline no-caps color="primary" icon="upload" label="Subir archivos" :disable="busy||loading" @click="input?.click()"/><input ref="input" type="file" :accept="accept" multiple class="gallery-file-input" @change="upload"/></div><small>Imágenes JPG, PNG, WebP hasta 5 MB · Videos MP4 o WebM hasta 25 MB. Solo material autorizado para difusión pública.</small><label v-if="mode!=='video'" class="check"><input type="checkbox" v-model="optimize" :disabled="busy"/> Optimizar imágenes nuevas automáticamente (WebP cuando reduce tamaño)</label><q-linear-progress v-if="busy||loading" indeterminate color="primary"/><p v-if="error" class="error">{{error}}</p><p v-if="notice" class="success">{{notice}}</p><div class="media-library-filters"><input v-model="search" placeholder="Buscar archivos…" @input="page=1"/><select v-if="mode==='all'" v-model="filter" @change="page=1"><option value="all">Todos</option><option value="image">Fotos</option><option value="video">Videos</option></select><q-btn flat round icon="refresh" aria-label="Actualizar" :disable="busy" @click="load"/></div><p v-if="!loading&&!visible.length">No hay archivos en esta selección.</p><div class="media-library-grid"><article v-for="item in shown" :key="item.key" class="media-tile"><div class="media-thumb"><img v-if="item.kind==='image'" :src="item.url" :alt="item.title" loading="lazy"/><button v-else type="button" class="media-play" :aria-label="'Ver '+item.title" @click="preview=preview===item.key?null:item.key"><q-icon name="play_circle" size="34px"/><span>Video</span></button><video v-if="preview===item.key&&item.kind==='video'" :src="item.url" controls playsinline preload="none"/></div><strong>{{item.title}}</strong><small>{{item.kind==='video'?'Video':'Foto'}} · {{item.owned?'Biblioteca':'Publicación / sitio'}}</small><q-btn v-if="mode!=='all'" outline dense no-caps label="Utilizar" :disable="busy" @click="emit('select',item)"/><div v-else class="media-tile-actions"><a :href="item.url" target="_blank" rel="noopener noreferrer">Abrir</a><q-btn v-if="item.owned" flat dense round color="negative" icon="delete_outline" aria-label="Eliminar archivo" :disable="busy" @click="remove(item)"/></div></article></div><div v-if="pageCount>1" class="media-pagination"><q-btn flat round icon="chevron_left" :disable="page<=1" @click="page--"/>{{Math.min(page,pageCount)}} / {{pageCount}}<q-btn flat round icon="chevron_right" :disable="page>=pageCount" @click="page++"/></div></section>
</template>