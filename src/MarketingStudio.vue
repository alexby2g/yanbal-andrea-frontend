<script setup>
import {computed,ref,watch,nextTick,onMounted,onUnmounted} from 'vue';
import {QBtn,QIcon} from 'quasar';
import './marketing.css';
import {formats,themes,contain,imagePath,filename,wrapText} from './marketing-utils.js';
const props=defineProps({posts:Array,brand:String,appearance:Object});
const products=computed(()=>props.posts.filter(p=>['product','promotion'].includes(p.kind)&&p.published&&p.effective_visible&&p.image_url));
const id=ref(''),photo=ref(0),format=ref('square'),theme=ref('editorial'),headline=ref(''),caption=ref('Consulta disponibilidad con Andrea'),cta=ref('Descubre más'),canvas=ref(null),status=ref(''),error=ref(''),busy=ref(false),ready=ref(false),local=ref(null);
const product=computed(()=>products.value.find(p=>String(p.id)===id.value)),photos=computed(()=>product.value?.image_urls?.length?product.value.image_urls:product.value?.image_url?[product.value.image_url]:[]);
let seq=0,localUrl='',timer=null,alive=true;
function release(){if(localUrl)URL.revokeObjectURL(localUrl);localUrl='';local.value=null;}
watch(products,p=>{if(!p.some(x=>String(x.id)===id.value))id.value=String(p[0]?.id||'');},{immediate:true});
watch(id,()=>{release();photo.value=0;headline.value=product.value?.title||'';},{immediate:true});
function pick(e){const f=e.target.files?.[0];e.target.value='';if(!f)return;if(f.size>5*1048576||!['image/png','image/jpeg','image/webp'].includes(f.type)){error.value='Selecciona JPG, PNG o WebP de hasta 5 MB.';return;}release();localUrl=URL.createObjectURL(f);local.value=localUrl;}
function loadImage(url){return new Promise((resolve,reject)=>{const img=new Image();const timeout=setTimeout(()=>{img.src='';reject(Error('La imagen tardó demasiado en cargar.'));},12000);img.onload=()=>{clearTimeout(timeout);resolve(img);};img.onerror=()=>{clearTimeout(timeout);reject(Error('No se pudo cargar la foto. Prueba otra o usa una copia local.'));};img.src=url;});}
function textBlock(ctx,text,x,y,w,h,{size=60,min=26,color='#333',family='Georgia',weight='400',align='left'}={}){
 let lines=[],fs=size;for(;fs>=min;fs-=2){ctx.font=weight+' '+fs+'px '+family;lines=wrapText(text,w,s=>ctx.measureText(s).width);if(lines.length*fs*1.18<=h)break;}
 fs=Math.max(fs,min);ctx.font=weight+' '+fs+'px '+family;const max=Math.max(1,Math.floor(h/(fs*1.18)));if(lines.length>max){lines=lines.slice(0,max);let last=lines[max-1];while(last&&ctx.measureText(last+'…').width>w)last=last.slice(0,-1);lines[max-1]=last+'…';}
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='top';lines.forEach((line,i)=>ctx.fillText(line,x,y+i*fs*1.18));ctx.textAlign='left';
}
async function render(){const own=++seq;ready.value=false;error.value='';if(!product.value||!canvas.value){busy.value=false;return;}busy.value=true;try{
 let image;const url=local.value||imagePath(photos.value[photo.value],location.origin);image=await loadImage(url);
 if(!alive||own!==seq)return;
 const f=formats[format.value],t=themes[theme.value],c=canvas.value;c.width=f.width;c.height=f.height;const ctx=c.getContext('2d');const W=c.width,H=c.height,wide=format.value==='banner',story=format.value==='story',pad=wide?48:66;
 const gradient=ctx.createLinearGradient(0,0,W,H);gradient.addColorStop(0,t.bg);gradient.addColorStop(1,t.end);ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle=t.accent;ctx.lineWidth=2;ctx.strokeRect(24,24,W-48,H-48);ctx.globalAlpha=.23;ctx.beginPath();ctx.ellipse(W*.72,H*.42,W*.23,H*.31,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
 const brand=String(props.brand||'Yanbal con Andrea').slice(0,100);
 textBlock(ctx,brand,pad,pad,W-2*pad,wide?55:76,{size:wide?32:40,min:22,color:t.ink,family:'Arial',weight:'600'});
 const x=wide?Math.round(W*.52):pad,y=wide?105:story?250:190,w=wide?W-x-pad:W-pad*2,h=wide?H-y-pad:story?920:510;
 ctx.fillStyle=t.panel;ctx.fillRect(x,y,w,h);const r=contain(image.naturalWidth,image.naturalHeight,x+16,y+16,w-32,h-32);ctx.drawImage(image,r.x,r.y,r.width,r.height);
 const tx=pad,ty=wide?115:y+h+(story?55:28),tw=wide?x-pad*2:W-pad*2,th=wide?210:story?230:135;
 textBlock(ctx,headline.value,tx,ty,tw,th,{size:wide?48:story?82:58,min:28,color:t.ink,weight:'500'});
 textBlock(ctx,caption.value,tx,ty+th+12,tw,wide?100:story?105:74,{size:wide?27:story?38:29,min:20,color:t.ink,family:'Arial'});
 const ctaY=wide?H-pad-62:story?H-pad-115:H-pad-62;ctx.fillStyle=t.accent;ctx.fillRect(tx,ctaY,tw,wide?52:story?74:52);
 textBlock(ctx,cta.value,tx+14,ctaY+10,tw-28,wide?35:story?54:35,{size:wide?24:story?36:25,min:18,color:['christmas','gold'].includes(theme.value)?'#30271e':'#ffffff',family:'Arial',weight:'600'});
 if(story)textBlock(ctx,'yambalcontigo.vercel.app',tx,H-pad-28,tw,28,{size:24,min:20,color:t.ink,family:'Arial'});
 // Ensure the source can be exported, not just displayed in a tainted canvas.
 ctx.getImageData(0,0,1,1);ready.value=true;
 }catch(e){if(alive&&own===seq)error.value=e.message||'No se pudo generar el diseño.';}finally{if(alive&&own===seq)busy.value=false;}}
function schedule(){ready.value=false;seq++;clearTimeout(timer);timer=setTimeout(()=>nextTick(render),160);}
watch([id,photo,format,theme,headline,caption,cta,local,()=>props.brand],schedule);
onMounted(schedule);onUnmounted(()=>{alive=false;seq++;clearTimeout(timer);release();});
function download(){if(!ready.value||busy.value)return;try{canvas.value.toBlob(blob=>{if(!blob||!alive)return;const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=filename(headline.value,format.value);a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);status.value='Imagen preparada para descargar.';},'image/png');}catch{error.value='No se pudo exportar. Usa una copia local de la fotografía.';}}
</script>
<template><section class="marketing-studio"><header><div><span class="eyebrow">CREATIVE TOOLS · YANBAL CON ANDREA</span><h2>Marketing Studio</h2><p>Crea publicidad usando las fotografías reales de publicaciones vigentes. El diseño se genera en tu navegador, sin modificar los originales.</p></div></header><p v-if="!products.length">Publica un producto con fotografía y vigencia activa para comenzar.</p><div v-else class="marketing-layout"><div class="marketing-controls"><label>Producto<select v-model="id"><option v-for="p in products" :key="p.id" :value="String(p.id)">{{p.title}}</option></select></label><label>Fotografía<select v-model.number="photo" @change="release"><option v-for="(url,i) in photos" :key="i" :value="i">Foto {{i+1}}</option></select></label><div class="marketing-photos"><button v-for="(url,i) in photos" :key="i" type="button" :aria-label="'Seleccionar foto '+(i+1)" :aria-pressed="photo===i&&!local" @click="release();photo=i"><img :src="url" alt="" loading="lazy"/></button></div><label class="marketing-local">Copia local opcional (si la imagen no permite exportación)<input type="file" accept="image/png,image/jpeg,image/webp" @change="pick"/></label><q-btn v-if="local" flat no-caps label="Volver a la foto original" @click="release"/><label>Formato<select v-model="format"><option v-for="(f,k) in formats" :key="k" :value="k">{{f.label}} · {{f.width}} × {{f.height}}</option></select></label><label>Estilo<select v-model="theme"><option v-for="(t,k) in themes" :key="k" :value="k">{{t.label}}</option></select></label><label>Título<input v-model="headline" maxlength="150"/></label><label>Texto breve<textarea v-model="caption" maxlength="120" rows="2"/></label><label>Llamada a la acción<input v-model="cta" maxlength="45"/></label><p class="marketing-note">Utiliza información real, sin precios públicos ni afirmaciones no verificadas. La descarga no publica automáticamente en redes.</p><q-btn color="primary" unelevated no-caps icon="download" label="Descargar PNG" :disable="!ready||busy" @click="download"/><q-btn flat no-caps icon="refresh" label="Regenerar vista previa" :disable="busy" @click="schedule"/></div><div class="marketing-preview"><div class="marketing-preview-head"><strong>Vista previa</strong><small>{{formats[format].width}} × {{formats[format].height}} px</small></div><p v-if="error" class="error" role="alert">{{error}}</p><p v-if="busy" role="status">Generando diseño…</p><canvas ref="canvas" v-show="ready" :aria-label="'Vista previa de '+headline"></canvas><p v-if="status" role="status">{{status}}</p><p v-if="!ready&&!busy&&!error">Selecciona una foto para comenzar.</p></div></div></section></template>
