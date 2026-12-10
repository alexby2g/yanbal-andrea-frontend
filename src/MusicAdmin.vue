<script setup>
import {ref,computed,onMounted,onUnmounted} from 'vue';
import {QBtn,QCard,QCardSection,QLinearProgress,QIcon} from 'quasar';
const props=defineProps({request:{type:Function,required:true}});const emit=defineEmits(['working','saved']);
const form=ref(null),file=ref(null),preview=ref(''),rights=ref(false),action=ref('keep'),busy=ref(false),loading=ref(false),error=ref(''),notice=ref(''),input=ref(null),audio=ref(null);
const source=computed(()=>action.value==='remove'?'':preview.value||form.value?.audio_url||'');
const valid=computed(()=>form.value&&form.value.title.trim()&&(!form.value.enabled||source.value)&&(action.value!=='replace'||rights.value));
let alive=true;
function clearPreview(){audio.value?.pause();if(preview.value)URL.revokeObjectURL(preview.value);preview.value='';file.value=null;rights.value=false;if(input.value)input.value.value='';}
function reset(d){clearPreview();form.value={...d};action.value='keep';}
async function load(){loading.value=true;error.value='';try{const d=await props.request('/api/admin/music',{},true);if(alive)reset(d);}catch(e){if(alive)error.value=e.message;}finally{if(alive)loading.value=false;}}
function choose(e){const f=e.target.files?.[0];if(!f)return;if(!/\.mp3$/i.test(f.name)||f.size>8*1024*1024||f.size<100){error.value='Elige un MP3 de hasta 8 MB.';e.target.value='';return;}clearPreview();file.value=f;preview.value=URL.createObjectURL(f);action.value='replace';error.value='';notice.value='';if(!form.value.title||form.value.title==='Música navideña')form.value.title=f.name.replace(/\.mp3$/i,'').slice(0,100);}
function remove(){if(!confirm('¿Retirar la canción de la página? Se desactivará la música.'))return;clearPreview();action.value='remove';form.value.enabled=false;}
function cancelFile(){clearPreview();action.value='keep';if(!form.value.audio_url)form.value.enabled=false;}
function setPreviewVolume(){if(audio.value&&form.value){try{audio.value.volume=form.value.volume/100;}catch{}audio.value.muted=form.value.volume===0;}}
async function save(){if(!valid.value||busy.value)return;busy.value=true;emit('working',true);error.value='';notice.value='';audio.value?.pause();try{const body=new FormData();body.append('data',JSON.stringify({...form.value,action:action.value,rights:rights.value}));if(file.value)body.append('audio',file.value);const d=await props.request('/api/admin/music',{method:'PUT',body},true);if(alive){reset(d);notice.value='Música guardada. Los visitantes pueden iniciarla cuando esté activa.';emit('saved');}}catch(e){if(alive)error.value=e.message;}finally{busy.value=false;emit('working',false);}}
onMounted(load);onUnmounted(()=>{alive=false;clearPreview();emit('working',false);});
</script>
<template>
<q-card flat bordered class="admin-surface music-admin"><q-card-section>
 <div class="music-admin-heading"><div><span class="eyebrow">EXPERIENCIA SENSORIAL</span><h2>Música ambiental</h2><p>Acompaña la experiencia de tus clientes con una canción suave, sin reproducción automática invasiva.</p></div><q-btn flat round icon="refresh" aria-label="Recargar configuración musical" :disable="busy" :loading="loading" @click="load"/></div>
 <q-linear-progress v-if="busy||loading" indeterminate color="primary"/>
 <p v-if="error" class="error" role="alert">{{error}}</p><p v-if="notice" class="success" role="status">{{notice}}</p>
 <p v-if="!form&&!loading">No se pudo cargar la configuración. <button class="text-button" @click="load">Reintentar</button></p>
 <form v-if="form" class="music-admin-form" @submit.prevent="save">
  <div class="music-status"><q-icon name="music_note" size="25px"/><div><strong>{{form.active?'Activa públicamente':'Música aún no activa'}}</strong><small>Estado de la última configuración guardada.</small></div></div>
  <div class="fields">
   <label class="check wide"><input v-model="form.enabled" type="checkbox" :disabled="busy"> Activar música ambiental</label>
   <label class="wide">Nombre de la canción<input v-model="form.title" maxlength="100" required :disabled="busy"></label>
   <label class="wide">Cuándo mostrarla<select v-model="form.seasonal_only" :disabled="busy"><option :value="true">Solo durante el diseño de temporada activo</option><option :value="false">Todo el año</option></select></label>
   <label class="wide">Volumen inicial: {{form.volume}}%<input v-model.number="form.volume" type="range" min="0" max="50" step="1" :disabled="busy" @input="setPreviewVolume"></label>
   <label class="check wide"><input v-model="form.loop" type="checkbox" :disabled="busy"> Repetir canción continuamente</label>
  </div>
  <div class="music-upload">
   <h3>Archivo musical</h3><p>MP3, máximo 8 MB. El archivo se carga al almacenamiento multimedia al guardar.</p>
   <input ref="input" type="file" accept=".mp3,audio/mpeg" :disabled="busy" @change="choose">
   <p v-if="file"><strong>{{file.name}}</strong> · {{(file.size/1048576).toFixed(2)}} MB</p>
   <audio v-if="source" :key="source" ref="audio" :src="source" controls preload="none" @loadedmetadata="setPreviewVolume" @play="setPreviewVolume"/>
   <div class="music-admin-actions"><q-btn v-if="action!=='keep'" flat no-caps label="Cancelar cambio de archivo" :disable="busy" @click="cancelFile"/><q-btn v-if="source" outline no-caps color="negative" icon="delete_outline" label="Retirar canción" :disable="busy" @click="remove"/></div>
   <label v-if="action==='replace'" class="check music-rights"><input v-model="rights" type="checkbox" required :disabled="busy"><span>Confirmo que tengo autorización o licencia para publicar esta música en la página comercial.</span></label>
  </div>
  <p class="music-help">Los visitantes deben pulsar reproducir. La música se pausa al abrir videos o al cambiar a otra pestaña. Algunos dispositivos controlan el volumen desde el sistema.</p>
  <q-btn color="primary" unelevated no-caps icon="save" label="Guardar configuración musical" type="submit" :loading="busy" :disable="!valid||busy"/>
 </form>
</q-card-section></q-card>
</template>
