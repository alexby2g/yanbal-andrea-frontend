<script setup>
import {computed,ref,watch} from 'vue';
import {QDialog,QCard,QCardSection,QBtn,QIcon} from 'quasar';
import {recommend} from './beauty-recommend.js';
const props=defineProps({config:Object,posts:Array,contact:Function,saved:Function,giftsEnabled:Boolean,perfumeEnabled:Boolean});
const emit=defineEmits(['close','product','save','list','gift','gifts','perfume']);
const goals=[{id:'gift',label:'Un regalo especial',icon:'redeem'},{id:'perfume',label:'Mi perfume ideal',icon:'spa'},{id:'face',label:'Cuidado facial',icon:'face'},{id:'body',label:'Cuidado corporal',icon:'water_drop'},{id:'makeup',label:'Maquillaje',icon:'brush'},{id:'jewelry',label:'Joyería',icon:'diamond'},{id:'home',label:'Detalles para el hogar',icon:'home'},{id:'offers',label:'Promociones vigentes',icon:'local_offer'},{id:'all',label:'Explorar todo',icon:'search'}];
const groupOptions=[{id:'',label:'Cualquier categoría'},...goals.filter(g=>['perfume','face','body','makeup','jewelry','home'].includes(g.id))];
const filters={perfume:[{id:'fresh',label:'Fresco / cítrico'},{id:'woody',label:'Amaderado'},{id:'floral',label:'Floral'},{id:'sweet',label:'Dulce'},{id:'men',label:'Masculino'},{id:'women',label:'Femenino'}],face:[{id:'hydrate',label:'Hidratación'},{id:'repair',label:'Reparación'},{id:'age',label:'Antiarrugas'}],body:[{id:'hydrate',label:'Hidratación'},{id:'repair',label:'Reparación'}]};
const goal=ref(''),category=ref(''),traits=ref([]),query=ref(''),submitted=ref(false),searchInput=ref(null);
const availableTraits=computed(()=>filters[goal.value==='gift'?category.value:goal.value]||[]);
const results=computed(()=>submitted.value?recommend(props.posts,{goal:goal.value||'all',category:category.value,traits:traits.value,query:query.value,limit:props.config.max_results}):[]);
function choose(id){goal.value=id;category.value='';traits.value=[];query.value='';submitted.value=false;}
function reset(){choose('');}
function toggle(k){traits.value=traits.value.includes(k)?traits.value.filter(x=>x!==k):[...traits.value,k];submitted.value=false;}
watch([query,category],()=>{submitted.value=false;},{flush:'sync'});watch(category,()=>traits.value=[],{flush:'sync'});
function submit(){if(!goal.value&&!query.value.trim())return;if(!goal.value)goal.value='all';submitted.value=true;}
function broaden(){traits.value=[];query.value='';submitted.value=true;}
</script>
<template>
<q-dialog :model-value="true" @update:model-value="v=>!v&&emit('close')" class="beauty-dialog">
 <q-card class="beauty-panel">
  <q-card-section class="beauty-head"><div class="beauty-mark"><q-icon name="auto_awesome" size="25px"/></div><div class="beauty-head-copy"><small>ORIENTACIÓN COMERCIAL</small><h2>{{config.title}}</h2><span>Basado en nuestro catálogo vigente</span></div><q-btn flat round dense icon="close" aria-label="Cerrar asistente" @click="emit('close')"/></q-card-section>
  <q-card-section class="beauty-body">
   <div class="beauty-bubble">{{config.greeting}}</div><q-btn v-if="perfumeEnabled" outline no-caps icon="spa" label="Cuestionario de perfume ideal" @click="emit('perfume')"/>
   <form class="beauty-search" @submit.prevent="submit"><label for="beauty-search">Busca por nombre o característica del catálogo</label><div><input id="beauty-search" ref="searchInput" v-model="query" maxlength="100" placeholder="Ej. OHM, cítrico, hidratante"><q-btn unelevated color="primary" type="submit" icon="search" aria-label="Buscar productos" :disable="!query.trim()&&!goal"/></div></form>
   <div v-if="!goal" class="beauty-goals"><button v-for="g in goals" :key="g.id" type="button" @click="choose(g.id)"><q-icon :name="g.icon" size="23px"/><span>{{g.label}}</span><q-icon name="chevron_right" size="18px"/></button></div>
   <template v-else><div class="beauty-step"><strong>{{goals.find(g=>g.id===goal)?.label}}</strong><q-btn flat dense no-caps label="Cambiar búsqueda" icon="restart_alt" @click="reset"/></div>
    <label v-if="goal==='gift'" class="beauty-category">¿Qué tipo de regalo te gustaría explorar?<select v-model="category"><option v-for="g in groupOptions" :key="g.id" :value="g.id">{{g.label}}</option></select></label>
    <div v-if="availableTraits.length" class="beauty-traits"><p>¿Qué características te interesan? (opcional)</p><button v-for="t in availableTraits" :key="t.id" type="button" :aria-pressed="traits.includes(t.id)" @click="toggle(t.id)">{{t.label}}</button><small>Solo se consideran las características descritas en el catálogo.</small></div>
    <q-btn v-if="giftsEnabled&&goal==='gift'" outline no-caps icon="redeem" label="Armar un regalo" @click="emit('gifts')"/>
    <q-btn class="beauty-submit" color="primary" unelevated no-caps icon="auto_awesome" label="Ver recomendaciones" @click="submit"/>
   </template>
   <section v-if="submitted" class="beauty-results" aria-live="polite">
    <h3>{{results.length?'Opciones que podrían interesarte':'No encontramos coincidencias exactas'}}</h3>
    <p v-if="!results.length">No tenemos información suficiente para recomendarte un artículo con esos criterios. Puedes cambiar los filtros o pedir orientación a Andrea.</p>
    <q-btn v-if="!results.length&&(traits.length||query.trim())" flat no-caps label="Ver opciones sin estos filtros" @click="broaden"/>
    <article v-for="r in results" :key="r.post.id" class="beauty-result"><button type="button" class="beauty-photo" :aria-label="'Ver '+r.post.title" @click="emit('product',r.post)"><img v-if="r.post.image_url" :src="r.post.image_url" :alt="r.post.title" loading="lazy" decoding="async"><q-icon v-else name="image" size="36px"/></button><div class="beauty-result-copy"><small>{{r.post.category}}<span v-if="r.post.kind==='promotion'"> · Promoción</span></small><strong>{{r.post.title}}</strong><p>{{r.reason}}</p><div class="beauty-result-actions"><q-btn flat dense no-caps label="Ver producto" @click="emit('product',r.post)"/><q-btn flat dense :icon="saved(r.post)?'favorite':'favorite_border'" :aria-label="(saved(r.post)?'Retirar ':'Guardar ')+r.post.title" :aria-pressed="saved(r.post)" @click="emit('save',r.post)"/><q-btn v-if="giftsEnabled" flat dense icon="redeem" aria-label="Añadir a mi regalo" @click="emit('gift',r.post)"/><a v-if="contact(r.post)" :href="contact(r.post)" :data-analytics-product="r.post.id" target="_blank" rel="noopener noreferrer">Consultar ↗</a></div></div></article>
    <p v-if="results.length" class="beauty-note">Confirma disponibilidad y condiciones con Andrea. No se realizan diagnósticos ni recomendaciones médicas.</p>
   </section>
  </q-card-section>
  <q-card-section class="beauty-footer"><q-btn outline no-caps icon="favorite_border" label="Mi lista" @click="emit('list')"/><a v-if="contact()" :href="contact()" target="_blank" rel="noopener noreferrer" class="beauty-contact">Hablar con Andrea <q-icon name="chat"/></a><small>Asistente guiado, no chat humano. Tu búsqueda se procesa en este navegador; no se guarda en el servidor.</small></q-card-section>
 </q-card>
</q-dialog>
</template>
