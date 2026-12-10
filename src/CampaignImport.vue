<script setup>
import {ref,computed} from 'vue';
import {QBtn,QCard,QCardSection,QIcon,QLinearProgress} from 'quasar';
const props=defineProps({request:{type:Function,required:true}});
const emit=defineEmits(['changed','working']);
const campaign=ref(''),rows=ref([]),busy=ref(false),error=ref(''),notice=ref(''),progress=ref(0),fileInput=ref(null);
const pending=computed(()=>rows.value.filter(x=>x.checked&&x.state!=='done'&&x.state!=='existing'));
function normalized(s){return s.normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('es');}
async function choose(e){
 const f=e.target.files?.[0];e.target.value='';if(!f||busy.value)return;
 error.value='';notice.value='';rows.value=[];campaign.value='';progress.value=0;
 try{
  if(f.size>30*1024*1024)throw Error('El paquete debe pesar menos de 30 MB.');
  const doc=JSON.parse(await f.text());
  if(doc.format!=='yanbal-campaign-v1'||typeof doc.campaign!=='string'||!Array.isArray(doc.posts)||!doc.posts.length||doc.posts.length>50)throw Error('El paquete de campaña no tiene un formato válido.');
  const seen=new Set();
  const next=doc.posts.map(p=>{
   if(!p||typeof p.title!=='string'||!p.title.trim()||p.title.length>150||typeof p.description!=='string'||p.description.length>10000||typeof p.category!=='string'||p.category.length>80||!['product','promotion'].includes(p.kind)||!Array.isArray(p.images)||p.images.length<1||p.images.length>8)throw Error('Hay una publicación inválida en el paquete.');
   const key=normalized(p.title);if(seen.has(key))throw Error('El archivo contiene títulos repetidos.');seen.add(key);
   const images=p.images.map(im=>{if(!im||!['image/jpeg','image/png','image/webp'].includes(im.mime)||typeof im.base64!=='string'||im.base64.length>7000000||typeof im.name!=='string'||im.name.length>200)throw Error('Fotografía inválida.');const raw=atob(im.base64);if(raw.length>5*1024*1024)throw Error('Una fotografía supera los 5 MB.');const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));const file=new File([bytes],im.name,{type:im.mime});return {file,src:'data:'+im.mime+';base64,'+im.base64};});
   return {title:p.title,description:p.description,category:p.category,kind:p.kind,featured:!!p.featured,images,checked:true,state:'ready',message:''};
  });
  rows.value=next;campaign.value=doc.campaign.slice(0,150);
 }catch(e){error.value=e.message||'No se pudo leer el paquete.';}
}
async function publish(){
 if(busy.value||!pending.value.length)return;
 const batch=[...pending.value];if(!confirm('¿Publicar '+batch.length+' novedades seleccionadas? Se omitirán títulos que ya existan.'))return;
 busy.value=true;emit('working',true);error.value='';notice.value='';progress.value=0;let done=0,skipped=0,failed=0;
 try{
  const old=await props.request('/api/admin/posts',{},true);const names=new Set(old.map(p=>normalized(p.title)));
  for(const item of batch){
   if(names.has(normalized(item.title))){item.state='existing';item.message='Ya existe una publicación con ese nombre.';skipped++;}
   else{
    item.state='uploading';item.message='';
    try{
     const body=new FormData();for(const k of ['title','description','category','kind','featured'])body.append(k,String(item[k]));body.append('published','true');
     item.images.forEach(x=>body.append('images',x.file));body.append('gallery_order',JSON.stringify(item.images.map((_,newIndex)=>({newIndex}))));
     await props.request('/api/admin/posts',{method:'POST',body},true);
     names.add(normalized(item.title));item.state='done';item.message='Publicada';done++;
    }catch(e){item.state='error';item.message=e.message;failed++;if(/sesión ha terminado/.test(e.message))break;}
   }
   progress.value=(done+skipped+failed)/batch.length;
  }
  notice.value=done+' publicadas · '+skipped+' existentes · '+failed+' con error. Puedes reintentar las pendientes.';
 }catch(e){error.value=e.message;}finally{busy.value=false;emit('working',false);emit('changed');}
}
</script>
<template>
<q-card flat bordered class="admin-surface"><q-card-section><h2>Importar novedades de campaña</h2><p>Selecciona un paquete de fotografías y publicaciones preparado para Yanbal con Andrea. Revisa los productos antes de publicarlos.</p>
<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:18px 0"><q-btn outline no-caps color="primary" icon="upload_file" label="Seleccionar paquete JSON" :disable="busy" @click="fileInput?.click()"/><input ref="fileInput" type="file" accept=".json,application/json" hidden @change="choose"/><strong v-if="campaign">{{campaign}} · {{rows.length}} novedades</strong></div>
<p v-if="error" class="error" role="alert">{{error}}</p><p v-if="notice" class="success" role="status">{{notice}}</p><q-linear-progress v-if="busy" :value="progress" color="primary" rounded size="8px"/>
<div v-for="item in rows" :key="item.title" class="admin-record" style="align-items:flex-start;gap:12px"><input type="checkbox" v-model="item.checked" :disabled="busy||item.state==='done'||item.state==='existing'" :aria-label="'Seleccionar '+item.title"/><img :src="item.images[0].src" :alt="item.title" style="width:76px;height:80px;object-fit:contain"/><div class="admin-record-info"><strong>{{item.title}}</strong><small>{{item.category}} · {{item.images.length}} foto(s)</small><p style="font-size:12px;white-space:normal;margin:4px 0">{{item.description}}</p><small v-if="item.message" :class="{error:item.state==='error'}">{{item.message}}</small></div><q-icon v-if="item.state==='done'" name="check_circle" color="positive" size="22px"/></div>
<div v-if="rows.length" class="editor-action-bar"><span>{{pending.length}} pendientes seleccionadas · Sin precios</span><q-btn color="primary" unelevated no-caps icon="publish" label="Publicar novedades seleccionadas" :loading="busy" :disable="!pending.length||busy" @click="publish"/></div>
</q-card-section></q-card>
</template>