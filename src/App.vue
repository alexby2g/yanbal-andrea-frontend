<script setup>
import { ref, reactive, computed, watch, nextTick, onMounted, onUnmounted } from 'vue';
import { lazyModule } from './lazy.js';
import { createRefresh } from './public-refresh.js';
const PhotoGallery=lazyModule(()=>import('./PhotoGallery.vue'));
const PhotoShare=lazyModule(()=>import('./PhotoShare.vue'));
import './photo-share.css';
import BannerCarousel from './BannerCarousel.vue';
const BannerAdmin=lazyModule(()=>import('./BannerAdmin.vue'));
const AppearanceAdmin=lazyModule(()=>import('./AppearanceAdmin.vue'));
const CampaignImport=lazyModule(()=>import('./CampaignImport.vue'));
const CampaignManager=lazyModule(()=>import('./CampaignManager.vue'));
const SecurityAdmin=lazyModule(()=>import('./SecurityAdmin.vue'));
const ReelsFeed=lazyModule(()=>import('./ReelsFeed.vue'));
const ReelsAdmin=lazyModule(()=>import('./ReelsAdmin.vue'));
const SeasonAdmin=lazyModule(()=>import('./SeasonManager.vue'));
import { seasonalVars } from './season-themes.js';
import './season-profiles.css';
import SeasonHero from './SeasonHero.vue';
import './season.css';
import ChristmasDecor from './ChristmasDecor.vue';
import './christmas.css';
const TeamPage=lazyModule(()=>import('./TeamPage.vue'));
const TeamAdmin=lazyModule(()=>import('./TeamAdmin.vue'));
import Testimonials from './Testimonials.vue';
import AmbientMusic from './AmbientMusic.vue';
const BeautyAssistant=lazyModule(()=>import('./BeautyAssistant.vue'));
const AssistantAdmin=lazyModule(()=>import('./AssistantAdmin.vue'));
const GiftPage=lazyModule(()=>import('./GiftPage.vue'));
const GiftAdmin=lazyModule(()=>import('./GiftAdmin.vue'));
const SystemAdmin=lazyModule(()=>import('./SystemAdmin.vue'));
const MarketingStudio=lazyModule(()=>import('./MarketingStudio.vue'));
const SocialAdmin=lazyModule(()=>import('./SocialAdmin.vue'));
const PremiumShowcase=lazyModule(()=>import('./PremiumShowcase.vue'));
const PerfumeFinder=lazyModule(()=>import('./PerfumeFinder.vue'));
const PerfumeFinderAdmin=lazyModule(()=>import('./PerfumeFinderAdmin.vue'));
const ConsultantSamples=lazyModule(()=>import('./ConsultantSamples.vue'));
const SamplesShowcase=lazyModule(()=>import('./SamplesShowcase.vue'));
import './samples.css';
import './perfume-finder.css';
const ProductPresentation=lazyModule(()=>import('./ProductPresentation.vue'));
import './premium.css';
import './professional.css';
import { giftAdd, giftProducts } from './gift-utils.js';
import './gifts.css';
import './beauty-assistant.css';
const MusicAdmin=lazyModule(()=>import('./MusicAdmin.vue'));
import './music.css';
const TestimonialsAdmin=lazyModule(()=>import('./TestimonialsAdmin.vue'));
import './testimonials.css';
import './team.css';
import './reels.css';
import './security.css';
import PwaInstall from './PwaInstall.vue';
import {pwaOnline} from './pwa.js';
import './pwa.css';
import './campaigns.css';
const MediaLibrary=lazyModule(()=>import('./MediaLibrary.vue'));
const DigitalCatalog=lazyModule(()=>import('./DigitalCatalog.vue'));
const AnalyticsAdmin=lazyModule(()=>import('./AnalyticsAdmin.vue'));
import {createAnalytics} from './analytics.js';
import './analytics.css';
import './digital-catalog.css';
const ProductVideo=lazyModule(()=>import('./ProductVideo.vue'));
import './media.css';
import {appearanceDefaults,themeVars} from './appearance.js';
import './appearance.css';
import './gallery.css';
import { QBtn, QCard, QCardSection, QDialog, QIcon, QBadge, QLinearProgress, QList, QItem, QItemSection, QItemLabel, QSeparator, QPagination } from 'quasar';
import './admin.css';
import './banners.css';
import './inquiry.css';
const API=(import.meta.env.VITE_API_URL||'http://localhost:4000').replace(/\/$/,'');
const types={product:'Producto',promotion:'Promoción',news:'Recuerdo / anuncio'};
const categories=['Perfumería','Maquillaje','Cuidado facial','Cuidado corporal','Joyería','Hogar','Otros'];
const memoryCategories=['Logros','Recuerdos','Eventos','Anuncios','Historias','Otros'];
const basePages=[{path:'/',label:'Inicio'},{path:'/catalogo',label:'Catálogo'},{path:'/revista',label:'Revista'},{path:'/reels',label:'Videos'},{path:'/recuerdos',label:'Recuerdos y logros'}];
const route=ref(location.pathname),routeQuery=ref(location.search);
const memoryFilter=ref('Todas'),adminFilter=ref('all');
const defaults={business_name:'Yanbal con Andrea',intro:'Descubre tu belleza, a tu manera.',whatsapp:'',catalog_url:'',instagram_url:'',facebook_url:'',tiktok_url:''};
const settings=reactive({...defaults}); const config=reactive({...defaults});
const appearance=reactive({...appearanceDefaults});
const appearanceError=ref('');
const season=ref(null),team=ref(null),music=ref(null),assistant=ref(null),assistantOpen=ref(false);
const perfumeFinder=ref(null),perfumeOpen=ref(false);
const sampleSummary=ref(null),samplesOpen=ref(false);
const samplesReady=computed(()=>!admin.value&&pwaOnline.value&&publicLoaded.value&&sampleSummary.value?.enabled&&sampleSummary.value.count>0);
function openSamples(){assistantOpen.value=false;perfumeOpen.value=false;inquiryOpen.value=false;samplesOpen.value=true;}
const perfumeReady=computed(()=>!admin.value&&pwaOnline.value&&publicLoaded.value&&perfumeFinder.value?.settings?.enabled);
function openPerfume(){assistantOpen.value=false;inquiryOpen.value=false;perfumeOpen.value=true;}
function perfumeProduct(p){perfumeOpen.value=false;openPost(p);}
function perfumeSaved(v){loadPublic();}
const assistantReady=computed(()=>!admin.value&&pwaOnline.value&&publicLoaded.value&&assistant.value?.enabled);
function assistantSaved(v){assistant.value=v;loadPublic();}
function assistantProduct(p){assistantOpen.value=false;openPost(p);}
function assistantList(){assistantOpen.value=false;inquiryOpen.value=true;}

async function loadMusic(){try{music.value=await request('/api/music');}catch{music.value=null;}}
function musicSaved(){loadMusic();}
const presentationOpen=ref(false);
const gifts=ref(null),giftIds=ref([]),giftNotice=ref(''),giftDraft=ref({occasion:'especial',recipient:'',dedication:'',presentation:'consultar'});
const giftEnabled=computed(()=>gifts.value?.settings?.enabled===true);
const pages=computed(()=>[...basePages,...(giftEnabled.value?[{path:'/regalos',label:'Regalos'}]:[]),...(team.value?.enabled?[{path:'/equipo',label:'Únete al equipo'}]:[])]);
function giftSaved(){loadPublic();}
function addGift(p){const r=giftAdd(giftIds.value,p,posts.value);giftIds.value=r.ids;giftNotice.value=r.message;assistantOpen.value=false;go('/regalos');}
function openGifts(){assistantOpen.value=false;go('/regalos');}
async function loadTeam(){try{team.value=await request('/api/team');}catch{team.value=null;}}
function teamSaved(v){team.value=v;}
const teamContact=computed(()=>team.value?.enabled&&settings.whatsapp?'https://wa.me/'+settings.whatsapp+'?text='+encodeURIComponent(team.value.contact_message):'');

async function loadSeason(){try{season.value=await request('/api/season');}catch{season.value=null;}}
function seasonSaved(){loadPublic();}
const seasonStyle=computed(()=>season.value?.active?seasonalVars(season.value,appearance):{});

async function loadAppearance(){try{Object.assign(appearance,appearanceDefaults,await request('/api/appearance'));appearanceError.value='';}catch(e){appearanceError.value=e.message;}}
function appearanceSaved(data){Object.assign(appearance,appearanceDefaults,data);settings.intro=data.welcome_title;config.intro=data.welcome_title;appearanceError.value='';}
const logoFallback=e=>{if(!e.target.src.endsWith('/brand/yanbal.webp'))e.target.src='/brand/yanbal.webp';};
const publicLoaded=ref(false);
const posts=ref([]),adminPosts=ref([]),loading=ref(false),busy=ref(false),notice=ref(''),failure=ref(''),search=ref(''),filter=ref(new URLSearchParams(location.search).get('tipo')==='promotion'?'promotion':'all'),category=ref('Todas'),selected=ref(null);
const admin=ref(location.pathname==='/admin'),token=ref(sessionStorage.getItem('andrea_session')||''),tab=ref('dashboard'),email=ref(''),password=ref('');
const analytics=createAnalytics(API,()=>!admin.value&&!token.value);
const analyticsOff=ref(analytics.disabled());
function changeAnalytics(){analyticsOff.value=!analyticsOff.value;analytics.setDisabled(analyticsOff.value);if(!analyticsOff.value)recordPage();}
function recordPage(){analytics.page(route.value);}
function recordProduct(p){if(p&&p.kind!=='news')analytics.event('product_view',p.id);}

watch([appearance,admin,()=>settings.business_name],()=>{
 document.body.classList.toggle('site-themed',!admin.value);
 document.body.classList.toggle('site-no-motion',!appearance.motion&&!admin.value);
 for(const [k,v] of Object.entries(themeVars(appearance)))document.body.style.setProperty(k,v);
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',appearance.accent);
},{deep:true,immediate:true});
const blank=()=>({id:null,kind:'product',title:'',description:'',category:'Perfumería',published:false,featured:false,image_url:null,remove_image:false});
const MAX_IMAGES=8;
const form=reactive(blank()),fileInput=ref(null),editing=ref(false),gallery=ref([]),dragging=ref(false),saveMode=ref('');
const galleryVersion=ref(''),detailClose=ref(null);
const videoChoice=ref(null),videoAction=ref('keep'),mediaPicker=ref(''),mediaBusy=ref(false);
function pickMedia(asset){
 if(asset.kind==='video'){videoChoice.value=asset;videoAction.value='library';mediaPicker.value='';return;}
 if(gallery.value.length>=MAX_IMAGES||gallery.value.some(x=>x.libraryKey===asset.key||x.url===asset.url))return;
 gallery.value.push({url:asset.url,id:'library:'+asset.key,libraryKey:asset.key,file:null});
 if(!form.title.trim())form.title=asset.title.slice(0,150);
}
function clearVideo(){videoChoice.value=null;videoAction.value='remove';}

const postImages=p=>Array.isArray(p?.image_urls)&&p.image_urls.length?p.image_urls:p?.image_url?[p.image_url]:[];
const imageCount=p=>postImages(p).length;
const coverPreview=computed(()=>gallery.value[0]?.url||'');
const detailImages=computed(()=>postImages(selected.value));
const productRoute=computed(()=>/^\/producto\/\d+$/.test(route.value));
const currentProduct=computed(()=>productRoute.value?posts.value.find(p=>p.kind!=='news'&&String(p.id)===route.value.split('/').pop()):null);
const relatedProducts=computed(()=>{const p=currentProduct.value;if(!p)return [];return posts.value.filter(x=>x.kind!=='news'&&x.id!==p.id).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,8);});
const catalogSort=ref('recommended'),shareMessage=ref('');
const magazinePosts=computed(()=>posts.value.filter(p=>p.kind!=='news'));
const reels=computed(()=>posts.value.filter(p=>p.video_url&&p.reel_enabled!==false).sort((a,b)=>(a.reel_order||0)-(b.reel_order||0)||Number(b.featured)-Number(a.featured)||new Date(b.created_at)-new Date(a.created_at)));
const reelStart=()=>new URLSearchParams(routeQuery.value).get('video')||'';
function openReelPost(p){openPost(p);}

const isVisible=p=>p.effective_visible??p.published;
const postState=p=>!p.published?'Borrador':isVisible(p)?'Visible':'Programada / no vigente';
const postStateColor=p=>!p.published?'grey-7':isVisible(p)?'positive':'orange-8';
const adminMagazinePosts=computed(()=>adminPosts.value.filter(p=>isVisible(p)&&p.kind!=='news').sort((a,b)=>Number(b.featured)-Number(a.featured)||new Date(b.created_at)-new Date(a.created_at)));
function openPost(p){if(p.kind==='news'){selected.value=p;return;}go('/producto/'+p.id);}
const requestedPhoto=()=>{const n=Number(new URLSearchParams(routeQuery.value).get('foto'));return Number.isInteger(n)&&n>=1&&n<=8?n-1:0;};
const activePhoto=ref(requestedPhoto());
const photoIndex=(p,i=0)=>Number.isInteger(i)&&i>=0&&i<postImages(p).length?i:0;
const productShareLink=(p,i=0)=>location.origin+'/compartir/'+p.id+'/'+(photoIndex(p,i)+1);
watch([route,admin,()=>currentProduct.value?.id,()=>currentProduct.value?.title,()=>settings.business_name,()=>team.value?.enabled,()=>giftEnabled.value,publicLoaded],()=>{
 const p=currentProduct.value,brand=settings.business_name||'Yanbal con Andrea',paths={'/':'Belleza y novedades en Bolivia','/catalogo':'Catálogo Yanbal en Bolivia','/revista':'Revista digital','/reels':'Videos con Andrea','/recuerdos':'Recuerdos y logros','/equipo':'Únete al equipo de Andrea','/regalos':'Regalos y colecciones Yanbal'};
 const title=admin.value?'Administración | '+brand:p?.title?p.title+' | '+brand:(paths[route.value]||'Belleza para ti')+' | '+brand;
 document.title=title;
 const desc=route.value==='/equipo'?'Conoce el proceso y las condiciones para emprender de forma independiente con Andrea en Bolivia.':p?.title?'Descubre '+p.title+' y consulta disponibilidad directamente con Andrea.':'Explora productos, novedades y experiencias Yanbal en Bolivia. Atención personalizada con Andrea.';
 document.querySelector('meta[name="description"]')?.setAttribute('content',desc);
 document.querySelector('meta[property="og:title"]')?.setAttribute('content',title);
 document.querySelector('meta[property="og:description"]')?.setAttribute('content',desc);
 document.querySelector('meta[property="og:url"]')?.setAttribute('content','https://yambalcontigo.vercel.app'+route.value);
 document.querySelector('link[rel="canonical"]')?.setAttribute('href','https://yambalcontigo.vercel.app'+route.value);
 document.querySelector('meta[name="robots"]')?.setAttribute('content',admin.value||route.value==='/equipo'&&!team.value?.enabled||route.value==='/regalos'&&!giftEnabled.value||productRoute.value&&publicLoaded.value&&!p?'noindex,nofollow':'index,follow');
 const socialCover='https://yambalcontigo.vercel.app/brand/social-cover-v1.png',socialImage=p?.image_url||socialCover,socialAlt=p?.image_url?p.title:'Yanbal con Andrea — Belleza, historias e inspiración';
 const socialMeta=(attr,key,value)=>{const selector='meta['+attr+'="'+key+'"]';let node=document.querySelector(selector);if(value===null){node?.remove();return;}if(!node){node=document.createElement('meta');node.setAttribute(attr,key);document.head.appendChild(node);}node.setAttribute('content',value);};
 for(const key of ['og:image','og:image:secure_url'])socialMeta('property',key,socialImage);
 socialMeta('property','og:image:alt',socialAlt);
 for(const [key,value] of [['type','image/png'],['width','1200'],['height','630']])socialMeta('property','og:image:'+key,p?.image_url?null:value);
 for(const [key,value] of [['title',title],['description',desc],['image',socialImage],['image:alt',socialAlt]])socialMeta('name','twitter:'+key,value);
},{immediate:true,flush:'post'});
watch([route,admin],()=>{presentationOpen.value=false;});
const activePhotoUrl=computed(()=>postImages(currentProduct.value)[photoIndex(currentProduct.value,activePhoto.value)]||'');
watch([route,admin],()=>{if(!admin.value)recordPage();},{flush:'post'});
let lastProductKey='',lastPhotoKey='';
watch([route,admin,()=>currentProduct.value?.id],()=>{
 const key=!admin.value&&currentProduct.value?String(currentProduct.value.id):'';
 if(key!==lastProductKey){lastProductKey=key;lastPhotoKey='';if(key)recordProduct(currentProduct.value);}
},{flush:'post'});
watch([()=>currentProduct.value?.id,activePhoto,activePhotoUrl,admin],()=>{
 const p=currentProduct.value;if(admin.value||!p||!activePhotoUrl.value)return;
 const i=photoIndex(p,activePhoto.value)+1,key=String(p.id)+':'+i;
 if(lastPhotoKey!==key){lastPhotoKey=key;analytics.event('photo_view',p.id,i);}
},{flush:'post'});

watch([()=>currentProduct.value?.id,routeQuery],()=>{activePhoto.value=requestedPhoto();},{immediate:true});
function photoChanged(i){activePhoto.value=photoIndex(currentProduct.value,i);}
async function shareProduct(p){const link=productShareLink(p,activePhoto.value);shareMessage.value='';try{if(navigator.share){await navigator.share({title:p.title,url:link});}else{await navigator.clipboard.writeText(link);shareMessage.value='Enlace copiado.';}}catch(e){if(e.name!=='AbortError')shareMessage.value='Puedes copiar el enlace desde la barra de direcciones.';}}

let previousOverflow='',previousFocus=null;
watch(selected,async(value,old)=>{
 if(value&&!old){previousOverflow=document.body.style.overflow;previousFocus=document.activeElement;document.body.style.overflow='hidden';await nextTick();detailClose.value?.focus();}
 if(!value&&old){document.body.style.overflow=previousOverflow;await nextTick();previousFocus?.focus?.();}
});
const filtered=computed(()=>posts.value.filter(p=>p.kind!=='news'&&(filter.value==='all'||p.kind===filter.value)&&(category.value==='Todas'||p.category===category.value)&&`${p.title} ${p.description} ${p.category}`.toLowerCase().includes(search.value.toLowerCase().trim())));
const sortedCatalog=computed(()=>{const list=[...filtered.value];if(catalogSort.value==='new')list.sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));if(catalogSort.value==='name')list.sort((a,b)=>a.title.localeCompare(b.title,'es'));return list;});
const memories=computed(()=>posts.value.filter(p=>p.kind==='news'));
const memoryItems=computed(()=>memories.value.filter(p=>memoryFilter.value==='Todas'||p.category===memoryFilter.value));
const latestMemories=computed(()=>memories.value.slice(0,3));
const featuredProducts=computed(()=>posts.value.filter(p=>p.kind==='product').slice(0,3));
const defaultBanner={id:'initial',alt_text:'Colección de perfumes Yanbal',image_url:'/brand/perfumes.webp',placement:'both',target:'catalog',target_value:'',title:'',subtitle:'',button_text:'',active:true,layout:'wide'};
const banners=ref([defaultBanner]);
const homeBanners=computed(()=>banners.value.filter(x=>x.placement==='home'||x.placement==='both'));
const catalogBanners=computed(()=>banners.value.filter(x=>x.placement==='catalog'||x.placement==='both'));
const promotions=computed(()=>posts.value.filter(x=>x.kind==='promotion').slice(0,4));
async function loadBanners(){try{const data=await request('/api/banners');if(Array.isArray(data))banners.value=data;}catch{/* Keep last successful public banners, or initial image. */}}
function bannerHref(b){switch(b.target){case 'catalog':return '/catalogo';case 'promotions':return '/catalogo?tipo=promotion';case 'memories':return '/recuerdos';case 'whatsapp':return wa();case 'product':return posts.value.some(p=>p.kind!=='news'&&String(p.id)===String(b.target_value))?'/producto/'+b.target_value:'';case 'external':return safeLink(b.target_value);default:return '';}}
const vTilt={mounted(el){const move=e=>{if(!appearance.motion||e.pointerType!=='mouse'||!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--tilt-x',(-y*7)+'deg');el.style.setProperty('--tilt-y',(x*7)+'deg');};const reset=()=>{el.style.removeProperty('--tilt-x');el.style.removeProperty('--tilt-y');};el.addEventListener('pointermove',move);el.addEventListener('pointerleave',reset);el._tiltCleanup=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerleave',reset);};},unmounted(el){el._tiltCleanup?.();}};
const adminNav=[
  {key:'dashboard',label:'Resumen',icon:'dashboard'},
  {key:'system',label:'Estado y ayuda',icon:'fact_check'},
  {key:'marketing',label:'Marketing Studio',icon:'design_services'},
  {key:'perfume',label:'Perfume Finder',icon:'spa'},
  {key:'samples',label:'Mostradores',icon:'science'},
  {key:'banners',label:'Portada y destacados',icon:'view_carousel'},
  {key:'appearance',label:'Personalización',icon:'palette'},
  {key:'season',label:'Temporadas y diseños',icon:'celebration'},
  {key:'music',label:'Música ambiental',icon:'music_note'},
  {key:'assistant',label:'Asistente de belleza',icon:'auto_awesome'},
  {key:'gifts',label:'Regalos y colecciones',icon:'redeem'},
  {key:'team',label:'Equipo de Andrea',icon:'groups'},
  {key:'testimonials',label:'Testimonios y valoraciones',icon:'reviews'},
  {key:'campaigns',label:'Gestionar campañas',icon:'event_note'},
  {key:'trash',label:'Papelera',icon:'restore_from_trash'},
  {key:'security',label:'Seguridad y respaldos',icon:'security'},
  {key:'campaign',label:'Importar campaña',icon:'drive_folder_upload'},
  {key:'media',label:'Biblioteca multimedia',icon:'perm_media'},
  {key:'reels',label:'Videos y Reels',icon:'smart_display'},
  {key:'magazine',label:'Catálogo interactivo',icon:'auto_stories'},
  {key:'analytics',label:'Estadísticas',icon:'analytics'},
  {key:'product',label:'Productos',icon:'inventory_2'},
  {key:'promotion',label:'Promociones',icon:'local_offer'},
  {key:'news',label:'Recuerdos y logros',icon:'photo_library'},
  {key:'announcement',label:'Anuncios',icon:'campaign'},
  {key:'all',label:'Todas las publicaciones',icon:'article'},
  {key:'social',label:'Redes sociales',icon:'share'},
  {key:'settings',label:'Configuración',icon:'settings'}
];
const adminSearch=ref(''),adminStatus=ref('all'),adminPage=ref(1),adminLoading=ref(false),mobileMenu=ref(false);
const activeModule=computed(()=>adminNav.find(x=>x.key===tab.value)||adminNav[0]);
const dashboardStats=computed(()=>[
 {label:'Productos',n:adminPosts.value.filter(p=>p.kind==='product').length,icon:'inventory_2',key:'product'},
 {label:'Promociones',n:adminPosts.value.filter(p=>p.kind==='promotion').length,icon:'local_offer',key:'promotion'},
 {label:'Recuerdos y logros',n:adminPosts.value.filter(p=>p.kind==='news'&&p.category!=='Anuncios').length,icon:'photo_library',key:'news'},
 {label:'Anuncios',n:adminPosts.value.filter(p=>p.kind==='news'&&p.category==='Anuncios').length,icon:'campaign',key:'announcement'},
 {label:'Visibles',n:adminPosts.value.filter(isVisible).length,icon:'check_circle',key:'published'},
 {label:'Borradores',n:adminPosts.value.filter(p=>!p.published).length,icon:'edit_note',key:'draft'},
 {label:'Fuera de vigencia',n:adminPosts.value.filter(p=>p.published&&!isVisible(p)).length,icon:'schedule',key:'scheduled'}
]);
const visibleAdminPosts=computed(()=>adminPosts.value.filter(p=>{
 const k=tab.value;
 const matches=k==='all'||(k==='news'?p.kind==='news'&&p.category!=='Anuncios':k==='announcement'?p.kind==='news'&&p.category==='Anuncios':p.kind===k);
 return matches&&(adminStatus.value==='all'||(adminStatus.value==='published'?isVisible(p):adminStatus.value==='scheduled'?p.published&&!isVisible(p):!p.published))&&
 [p.title,p.category,p.description].join(' ').toLowerCase().includes(adminSearch.value.trim().toLowerCase());
}));
const adminPageCount=computed(()=>Math.max(1,Math.ceil(visibleAdminPosts.value.length/10)));
const pagePosts=computed(()=>visibleAdminPosts.value.slice((Math.min(adminPage.value,adminPageCount.value)-1)*10,Math.min(adminPage.value,adminPageCount.value)*10));
const recentPosts=computed(()=>[...adminPosts.value].sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at)).slice(0,5));
const publishingPercent=computed(()=>adminPosts.value.length?adminPosts.value.filter(isVisible).length/adminPosts.value.length:0);
function switchAdmin(key,force=false){
 if(busy.value||mediaBusy.value)return false;
 if(editing.value&&!force&&!window.confirm('¿Salir del editor? Los cambios sin guardar se perderán.'))return false;
 editing.value=false;releasePreview();
 tab.value=key;adminSearch.value='';adminStatus.value='all';adminPage.value=1;mobileMenu.value=false;failure.value='';notice.value='';
 window.scrollTo(0,0);return true;
}
function openMetric(key){if(['published','draft','scheduled'].includes(key)){if(switchAdmin('all'))adminStatus.value=key;}else switchAdmin(key);}
function quickCreate(key){if(!switchAdmin(key))return;newPost();}
function moduleFor(p){return p.kind==='news'?(p.category==='Anuncios'?'announcement':'news'):p.kind;}
function editFromDashboard(p){if(switchAdmin(moduleFor(p)))edit(p);}
function cancelEdit(){if(busy.value)return;editing.value=false;releasePreview();failure.value='';}
async function togglePublished(p){
 if(busy.value)return;
 busy.value=true;failure.value='';notice.value='';
 try{
  const body=new FormData();
  for(const k of ['kind','title','description','category','featured'])body.append(k,String(p[k]??''));
  body.append('published',String(!p.published));body.append('remove_image','false');
  await request('/api/admin/posts/'+p.id,{method:'PUT',body},true);
  await loadAdmin();await loadPublic();if(!failure.value)notice.value=p.published?'Publicación guardada como borrador.':'Publicación habilitada según sus fechas de vigencia.';
 }catch(e){failure.value=e.message;}finally{busy.value=false;}
}
const dateLabel=d=>d?new Intl.DateTimeFormat('es-BO',{dateStyle:'long',timeZone:'America/La_Paz'}).format(new Date(d)):'';
function changeKind(){form.category=form.kind==='news'?'Recuerdos':'Perfumería';}
function newPost(){edit();if(tab.value==='news'||tab.value==='announcement'){form.kind='news';changeKind();if(tab.value==='announcement')form.category='Anuncios';}else if(tab.value==='promotion'){form.kind='promotion';changeKind();}}
const stats=computed(()=>[{label:'Publicaciones',n:adminPosts.value.length},{label:'Visibles',n:adminPosts.value.filter(isVisible).length},{label:'Borradores',n:adminPosts.value.filter(p=>!p.published).length}]);
const safeLink=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:'';}catch{return '';}};
const socialProfiles=computed(()=>[{label:'Facebook',key:'facebook_url',mark:'f'},{label:'Instagram',key:'instagram_url',mark:'◎'},{label:'TikTok',key:'tiktok_url',mark:'♪'}].map(n=>({...n,href:safeLink(settings[n.key])})).filter(n=>n.href));
const facebookShare=link=>'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(link);
function socialSaved(s){Object.assign(config,s);Object.assign(settings,s);loadPublic();}
function inquiryText(post,i=0){return 'Hola Andrea, quiero información sobre '+post.title+'. ¿Me puedes indicar disponibilidad y precio?\n'+productShareLink(post,i);}
function wa(post,i=0){return settings.whatsapp?'https://wa.me/'+settings.whatsapp+'?text='+encodeURIComponent(post?inquiryText(post,i):'Hola Andrea, quiero conocer las novedades y productos.'):'';}
const inquiryOpen=ref(false),inquiryNote=ref(''),inquiryStatus=ref('');
function storedSelection(){try{const ids=JSON.parse(localStorage.getItem('andrea_inquiry_v1')||'[]');return Array.isArray(ids)?[...new Set(ids.filter(x=>typeof x==='string'&&/^\d{1,18}$/.test(x)))].slice(0,20):[];}catch{return [];}}
const inquiryIds=ref(storedSelection());
// Register sample watchers only after all state dependencies have been initialized.
watch([route,admin,pwaOnline],()=>samplesOpen.value=false);
watch(samplesReady,v=>{if(!v)samplesOpen.value=false;});
watch([admin,route,pwaOnline,assistant],()=>{if(admin.value||!pwaOnline.value||!assistant.value?.enabled||route.value==='/reels')assistantOpen.value=false;});
watch(inquiryOpen,v=>{if(v){assistantOpen.value=false;perfumeOpen.value=false;}});
watch([admin,route,pwaOnline,perfumeFinder],()=>{if(admin.value||!pwaOnline.value||!perfumeFinder.value?.settings?.enabled||route.value==='/reels')perfumeOpen.value=false;});
watch(route,()=>{perfumeOpen.value=false;});
function storedPhotos(){try{const x=JSON.parse(localStorage.getItem('andrea_inquiry_photos_v1')||'{}');return Object.fromEntries(Object.entries(x||{}).filter(([k,v])=>/^\d{1,18}$/.test(k)&&Number.isInteger(v)&&v>=0&&v<8));}catch{return {};}}
const inquiryPhotos=ref(storedPhotos());
const savedIndex=p=>photoIndex(p,inquiryPhotos.value[String(p.id)]||0);
const savedPhoto=p=>postImages(p)[savedIndex(p)]||'';
watch(inquiryPhotos,v=>{try{localStorage.setItem('andrea_inquiry_photos_v1',JSON.stringify(v));}catch{}},{deep:true});
const inquiryItems=computed(()=>inquiryIds.value.map(id=>posts.value.find(p=>String(p.id)===id&&p.kind!=='news')).filter(Boolean));
const isSaved=p=>inquiryIds.value.includes(String(p.id));
watch(inquiryIds,ids=>{try{localStorage.setItem('andrea_inquiry_v1',JSON.stringify(ids));}catch{}},{deep:true});
function toggleInquiry(p){const id=String(p.id);if(isSaved(p)){delete inquiryPhotos.value[id];inquiryIds.value=inquiryIds.value.filter(x=>x!==id);inquiryStatus.value='Producto retirado de tu lista.';}else if(inquiryIds.value.length<20){inquiryPhotos.value[id]=currentProduct.value?.id===p.id?photoIndex(p,activePhoto.value):0;inquiryIds.value=[...inquiryIds.value,id];analytics.event('favorite_add',p.id);inquiryStatus.value='Producto añadido a tu consulta.';}else{inquiryStatus.value='Puedes consultar hasta 20 productos a la vez.';inquiryOpen.value=true;}}
const inquiryLink=computed(()=>{if(!settings.whatsapp||!inquiryItems.value.length||!publicLoaded.value)return '';const lines=inquiryItems.value.map((p,i)=>(i+1)+'. '+p.title+' — '+productShareLink(p,savedIndex(p)));const note=inquiryNote.value.trim();return 'https://wa.me/'+settings.whatsapp+'?text='+encodeURIComponent('Hola Andrea, me interesan estos productos:\n'+lines.join('\n')+'\n\n¿Me puedes informar sobre disponibilidad y precios?'+(note?'\n'+note:''));});
watch(admin,v=>{if(v)inquiryOpen.value=false;});
async function request(path,options={},secure=false){
 const session=secure?token.value:'';const headers=new Headers(options.headers||{});
 if(secure){if(!session)throw Error('Inicia sesión nuevamente.');headers.set('Authorization',`Bearer ${session}`);}
 let response;try{const signal=options.signal||(!secure&&(!options.method||options.method==='GET')&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(25000):undefined);response=await fetch(API+path,{...options,headers,signal,cache:'no-store'});}catch{throw Error('No se pudo conectar con el servidor. Verifica la conexión.');}
 if(secure&&session!==token.value)throw Error('La sesión cambió. Recarga el módulo.');
 if(response.status===401&&secure){logout();failure.value='Tu sesión ha terminado. Ingresa nuevamente.';throw Error(failure.value);}
 if(!response.ok){let d;try{d=await response.json();}catch{}throw Object.assign(Error(d?.error||'No se pudo completar la operación.'),{status:response.status});}
 const result=response.status===204?null:await response.json();
 if(secure&&session!==token.value)throw Error('La sesión cambió. Recarga el módulo.');
 return result;
}
function applyPublicCore(s,p){Object.assign(settings,s);posts.value=p;publicLoaded.value=true;inquiryIds.value=inquiryIds.value.filter(id=>p.some(x=>String(x.id)===id&&x.kind!=='news'));}
const publicError=ref('');let publicCheckedAt=0;
const publicRefresh=createRefresh(async()=>{
 loading.value=!publicLoaded.value;publicError.value='';if(!admin.value)failure.value='';
 try{
  let data;
  try{data=await request('/api/bootstrap');}catch(e){if(e.status!==404)throw e;}
  if(data){
   if(!data.settings||!Array.isArray(data.posts)||!Array.isArray(data.banners)||!data.appearance||!data.season||!data.team||!data.music)throw Error('Respuesta pública incompleta.');
   applyPublicCore(data.settings,data.posts);banners.value=data.banners;
   Object.assign(appearance,appearanceDefaults,data.appearance);appearanceError.value='';
   season.value=data.season;team.value=data.team;music.value=data.music;assistant.value=data.assistant||null;perfumeFinder.value=data.perfume_finder||null;sampleSummary.value=data.samples||null;gifts.value=data.gifts||null;giftIds.value=giftProducts(posts.value,giftIds.value).map(p=>String(p.id));
  }else{
   // Transitional compatibility with previous backend deployments.
   const core=Promise.all([request('/api/settings'),request('/api/posts')]).then(([s,p])=>applyPublicCore(s,p));
   await Promise.all([core,loadBanners(),loadAppearance(),loadSeason(),loadTeam(),loadMusic()]);
  }
  lastCampaignDay=boliviaDay();publicCheckedAt=Date.now();return true;
 }catch(e){publicError.value=e.message;if(!admin.value)failure.value=e.message;publicLoaded.value=false;posts.value=[];banners.value=[];season.value=null;team.value=null;music.value=null;assistant.value=null;perfumeFinder.value=null;sampleSummary.value=null;gifts.value=null;selected.value=null;return false;}finally{loading.value=false;}
},{ttl:30000});
function loadPublic(){return publicRefresh.fresh();}
function ensurePublic(){return publicRefresh.run(!publicLoaded.value||boliviaDay()!==lastCampaignDay);}
let adminFlight=null,adminFlightToken='';
function loadAdmin(){
 const session=token.value;if(!session)return Promise.resolve();
 if(adminFlight&&adminFlightToken===session)return adminFlight;
 adminLoading.value=true;adminFlightToken=session;
 const flight=(async()=>{try{
  const [p,s]=await Promise.all([request('/api/admin/posts',{},true),request('/api/settings'),loadAppearance(),loadSeason(),loadTeam(),loadMusic(),loadBanners()]);
  if(token.value!==session)return;adminPosts.value=p;Object.assign(config,s);
 }catch(e){if(token.value===session)failure.value=e.message;}finally{if(adminFlight===flight){adminLoading.value=false;adminFlight=null;adminFlightToken='';}}})();
 adminFlight=flight;return flight;
}
const requires2fa=ref(false),loginCode=ref('');
function resetLogin(){requires2fa.value=false;loginCode.value='';password.value='';failure.value='';}
async function login(){if(busy.value)return;busy.value=true;failure.value='';try{
 const result=await request('/api/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email.value,password:password.value,code:requires2fa.value?loginCode.value:''})});
 if(result.requires_2fa){requires2fa.value=true;loginCode.value='';return;}
 if(!result.token)throw Error('Respuesta de acceso inválida.');
 token.value=result.token;sessionStorage.setItem('andrea_session',token.value);resetLogin();await loadAdmin();
 }catch(e){failure.value=e.message;loginCode.value='';}finally{busy.value=false;}}
async function signout(){if(busy.value)return;busy.value=true;let confirmed=false;try{await request('/api/auth/logout',{method:'POST'},true);confirmed=true;}catch{}finally{logout();busy.value=false;if(!confirmed)failure.value='Sesión local cerrada. No se pudo confirmar la revocación en el servidor.';}}
function logout(){resetLogin();token.value='';sessionStorage.removeItem('andrea_session');adminPosts.value=[];editing.value=false;tab.value='dashboard';mobileMenu.value=false;releasePreview();notice.value='';}
function releasePreview(){for(const item of gallery.value)if(item.file)URL.revokeObjectURL(item.url);gallery.value=[];dragging.value=false;videoChoice.value=null;videoAction.value='keep';mediaPicker.value='';}
function edit(p=null){
 releasePreview();Object.assign(form,blank(),p||{});
 gallery.value=postImages(p).map(url=>({url,file:null,id:url}));videoChoice.value=p?.video_url?{url:p.video_url,title:p.title,kind:'video'}:null;videoAction.value='keep';
 galleryVersion.value=p?.updated_at?new Date(p.updated_at).toISOString():'';
 if(fileInput.value)fileInput.value.value='';editing.value=true;failure.value='';notice.value='';window.scrollTo({top:0,behavior:'smooth'});
}
function addFiles(items){
 if(busy.value)return;failure.value='';let rejected=0;
 for(const f of Array.from(items||[])){
  if(gallery.value.length>=MAX_IMAGES||f.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(f.type)){rejected++;continue;}
  if(gallery.value.some(x=>x.file&&x.file.name===f.name&&x.file.size===f.size&&x.file.lastModified===f.lastModified))continue;
  const url=URL.createObjectURL(f);gallery.value.push({url,file:f,id:url});if(!form.title.trim()&&form.kind!=='news')form.title=f.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').slice(0,150);
 }
 if(rejected)failure.value='Algunas fotos no se añadieron: máximo 8 imágenes JPG, PNG o WebP de 5 MB cada una.';
}
function chooseFiles(e){addFiles(e.target.files);e.target.value='';}
function dropFiles(e){dragging.value=false;addFiles(e.dataTransfer.files);}
function moveImage(index,to){if(busy.value||to<0||to>=gallery.value.length||index===to)return;const [item]=gallery.value.splice(index,1);gallery.value.splice(to,0,item);}
function removeGalleryImage(index){if(busy.value)return;const [item]=gallery.value.splice(index,1);if(item?.file)URL.revokeObjectURL(item.url);}
async function save(mode='current'){
 if(busy.value||mediaBusy.value)return;
 if(mode==='published')form.published=true;if(mode==='draft')form.published=false;if(form.kind!=='news'&&!gallery.value.length){failure.value='Añade al menos una fotografía del producto.';return;}
 busy.value=true;saveMode.value=mode;failure.value='';notice.value='';
 try{
  const body=new FormData();
  for(const k of ['kind','title','description','category','published','featured'])body.append(k,String(form[k]??''));
  let n=0;const order=gallery.value.map(item=>{if(item.libraryKey)return {libraryKey:item.libraryKey};if(!item.file)return {url:item.url};body.append('images',item.file);return {newIndex:n++};});
  body.append('gallery_order',JSON.stringify(order));body.append('video_action',videoAction.value);if(videoAction.value==='library')body.append('video_library_key',videoChoice.value.key);if(form.id&&galleryVersion.value)body.append('gallery_revision',galleryVersion.value);
  const saved=await request('/api/admin/posts'+(form.id?'/'+form.id:''),{method:form.id?'PUT':'POST',body},true);
  editing.value=false;releasePreview();tab.value=moduleFor(saved);adminSearch.value='';adminStatus.value='all';adminPage.value=1;
  await loadAdmin();await loadPublic();if(!failure.value)notice.value=saved.published?'Publicación guardada; se mostrará según su vigencia.':'Borrador guardado.';
 }catch(e){failure.value=e.message;}finally{busy.value=false;saveMode.value='';}
}
async function remove(p){if(!confirm(`¿Mover «${p.title}» a la papelera? Podrás recuperarla después.`))return;busy.value=true;failure.value='';try{await request('/api/admin/posts/'+p.id,{method:'DELETE'},true);notice.value='Publicación enviada a la papelera.';await loadAdmin();await loadPublic();}catch(e){failure.value=e.message;}finally{busy.value=false;}}
async function saveSettings(){busy.value=true;failure.value='';try{const s=await request('/api/admin/settings',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({...config,intro:appearance.revision?appearance.welcome_title:config.intro})},true);Object.assign(settings,s);Object.assign(config,s);notice.value='Configuración guardada.';}catch(e){failure.value=e.message;}finally{busy.value=false;}}
function go(path){const wasAdmin=admin.value;if(wasAdmin&&(busy.value||mediaBusy.value))return;if(admin.value&&editing.value&&!window.confirm('¿Salir del editor? Los cambios sin guardar se perderán.'))return;if(admin.value&&editing.value){editing.value=false;releasePreview();}const dest=new URL(path,location.origin);if(dest.origin!==location.origin)return;
 if(location.pathname+location.search!==dest.pathname+dest.search)history.pushState({},'',dest.pathname+dest.search);
 route.value=dest.pathname;routeQuery.value=dest.search;if(route.value==='/catalogo'){filter.value=dest.searchParams.get('tipo')==='promotion'?'promotion':'all';category.value='Todas';search.value='';}
 const isAdmin=dest.pathname==='/admin';admin.value=isAdmin;failure.value='';notice.value='';shareMessage.value='';selected.value=null;if(isAdmin&&token.value)loadAdmin();else if(!isAdmin){if(wasAdmin)loadPublic();else ensurePublic();}window.scrollTo(0,0);}
function navigate(isAdmin){go(isAdmin?'/admin':'/');}
function pop(){const wasAdmin=admin.value;route.value=location.pathname;routeQuery.value=location.search;if(route.value==='/catalogo'){filter.value=new URLSearchParams(location.search).get('tipo')==='promotion'?'promotion':'all';category.value='Todas';search.value='';}selected.value=null;admin.value=location.pathname==='/admin';if(admin.value&&token.value)loadAdmin();else if(!admin.value){if(wasAdmin)loadPublic();else ensurePublic();}}
function esc(e){if(e.key==='Escape')selected.value=null;}
watch(pwaOnline,online=>{if(!online&&!admin.value){selected.value=null;inquiryOpen.value=false;}else if(online&&!admin.value){loadPublic();}});
let campaignTimer=null;
const boliviaDay=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/La_Paz',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let lastCampaignDay=boliviaDay();
function refreshCampaignDay(){if(admin.value||document.hidden||!pwaOnline.value)return;if(!publicLoaded.value||boliviaDay()!==lastCampaignDay||Date.now()-publicCheckedAt>=120000)ensurePublic();}
function refreshVisible(){if(!admin.value&&!document.hidden)ensurePublic();}
onMounted(()=>{campaignTimer=setInterval(refreshCampaignDay,60000);document.addEventListener('visibilitychange',refreshVisible);analytics.mount();if(!admin.value)recordPage();window.addEventListener('popstate',pop);window.addEventListener('keydown',esc);if(admin.value){if(token.value)loadAdmin();}else loadPublic();});onUnmounted(()=>{clearInterval(campaignTimer);document.removeEventListener('visibilitychange',refreshVisible);analytics.destroy();releasePreview();if(selected.value)document.body.style.overflow=previousOverflow;window.removeEventListener('popstate',pop);window.removeEventListener('keydown',esc);});
</script>
<template>
<a v-if="!admin" href="#main-content" class="professional-skip">Saltar al contenido</a><header class="header"><a href="/" class="brand" @click.prevent="go('/')"><img class="brand-logo" :class="{'custom-brand-logo':appearance.custom_logo}" :src="appearance.logo_url" :alt="settings.business_name" @error="logoFallback"><span v-if="appearance.brand_suffix||appearance.tagline" class="brand-name">{{appearance.brand_suffix}}<small v-if="appearance.tagline">{{appearance.tagline}}</small></span></a><nav v-if="!admin" aria-label="Navegación principal"><a v-for="page in pages" :key="page.path" :href="page.path" :class="{current:route===page.path}" :aria-current="route===page.path?'page':undefined" @click.prevent="go(page.path)">{{page.label}}</a><a v-if="wa()" class="nav-contact" :href="wa()" target="_blank" rel="noopener">WhatsApp ↗</a><button type="button" class="inquiry-nav" @click="inquiryOpen=true" aria-label="Abrir mi lista de consulta"><q-icon name="favorite_border" size="21px"/><span>Mi lista</span><b v-if="inquiryIds.length">{{inquiryIds.length}}</b></button></nav><button v-else class="outline" @click="go('/')">Ver página ↗</button></header>
<PwaInstall :admin="admin" :editing="editing||busy||mediaBusy"/>
<AmbientMusic v-if="!admin&&music?.active&&music.audio_url" :config="music" :route="route" :blocked="!pwaOnline||route==='/reels'||!!selected||inquiryOpen||assistantOpen||presentationOpen||perfumeOpen||samplesOpen"/>
<button v-if="assistantReady&&assistant.show_floating&&route!=='/reels'&&!selected&&!inquiryOpen&&!assistantOpen&&!perfumeOpen&&!samplesOpen" class="beauty-launch" type="button" @click="assistantOpen=true" aria-label="Abrir asistente de belleza"><q-icon name="auto_awesome" size="23px"/><span>{{assistant.title}}</span></button>
<SamplesShowcase v-if="samplesReady&&samplesOpen" :request="request" :api="API" :whatsapp="settings.whatsapp" @close="samplesOpen=false"/>
<PerfumeFinder v-if="perfumeReady&&perfumeOpen" :config="perfumeFinder" :posts="posts" :contact="wa" @close="perfumeOpen=false" @product="perfumeProduct"/>
<BeautyAssistant v-if="assistantReady&&assistantOpen" :config="assistant" :posts="posts" :contact="wa" :saved="isSaved" :gifts-enabled="giftEnabled" :perfume-enabled="perfumeReady" @perfume="openPerfume" @gift="addGift" @gifts="openGifts" @close="assistantOpen=false" @product="assistantProduct" @save="toggleInquiry" @list="assistantList"/>
<main id="main-content" v-if="!admin" v-show="pwaOnline" :class="{'christmas-public':season?.active&&season.decor_enabled!==false,'season-themed':season?.active&&season.theme&&season.theme!=='christmas'}" :style="seasonStyle"><nav class="inquiry-mobile-nav" aria-label="Navegación móvil"><a v-for="page in pages" :key="page.path" :href="page.path" :class="{active:route===page.path}" :aria-current="route===page.path?'page':undefined" @click.prevent="go(page.path)">{{page.label}}</a></nav><div class="inquiry-sr" role="status" aria-live="polite">{{inquiryStatus}}</div>
<div v-if="publicError" class="professional-outage" role="alert"><strong>No pudimos actualizar el contenido.</strong><span>El catálogo se mostrará nuevamente cuando confirmemos su vigencia.</span><q-btn flat no-caps icon="refresh" label="Reintentar" :loading="loading" @click="loadPublic"/></div>
<ChristmasDecor v-if="season?.active&&season.decor_enabled!==false" :season="season" :motion="appearance.motion" :compact="route==='/reels'||route==='/revista'||productRoute"/>
<template v-if="route==='/'">
<SeasonHero v-if="season?.active" :season="season" :motion="appearance.motion" :autoplay="appearance.autoplay" :contact="wa()" @navigate="go"/>
<section class="hero welcome-hero" :class="{'season-original-hero':season?.active}"><div class="hero-text"><span v-if="appearance.welcome_kicker" class="eyebrow">{{appearance.welcome_kicker}}</span><h1>{{appearance.revision?appearance.welcome_title:settings.intro}}</h1><p>{{appearance.welcome_description}}</p><div class="actions"><a class="primary" href="/catalogo" @click.prevent="go('/catalogo')">{{appearance.catalog_button}} ↗</a><a class="outline" href="/recuerdos" @click.prevent="go('/recuerdos')">{{appearance.memories_button}} →</a></div></div><BannerCarousel :items="homeBanners" :resolve-link="bannerHref" @navigate="go" :auto="appearance.autoplay" :motion="appearance.motion" variant="home"/></section>
<section v-if="appearance.show_benefits" class="benefits"><span>✦ Belleza para cada ocasión</span><span>♡ Momentos para recordar</span><span>↗ Atención personalizada</span></section>
<section v-if="appearance.show_links" class="wrap welcome-links"><div class="section-heading"><div><span class="eyebrow">UN ESPACIO PARA TI</span><h2>Mucho más que belleza</h2></div></div><div class="story-links"><a class="story-link collection-link" href="/catalogo" @click.prevent="go('/catalogo')"><span class="eyebrow">01 / COLECCIÓN</span><h3>Encuentra tus favoritos</h3><p>Perfumes, maquillaje, cuidado personal y promociones.</p><span class="story-arrow">Ver catálogo ↗</span></a><a class="story-link memories-link" href="/recuerdos" @click.prevent="go('/recuerdos')"><span class="eyebrow">02 / NUESTRA HISTORIA</span><h3>Momentos que inspiran</h3><p>Recuerdos, reconocimientos, eventos y anuncios especiales.</p><span class="story-arrow">Explorar recuerdos ↗</span></a></div></section>
<PremiumShowcase v-if="appearance.show_promotions&&publicLoaded&&posts.some(p=>p.kind==='promotion'||p.kind==='product')" :posts="posts" :motion="appearance.motion" @product="openPost" @catalog="go('/catalogo')"/>
<section v-if="perfumeReady&&perfumeFinder.settings.show_home" class="wrap perfume-entry"><div><span class="eyebrow">PERFUME FINDER · TU ESENCIA</span><h2>{{perfumeFinder.settings.title}}</h2><p>{{perfumeFinder.settings.intro}}</p></div><q-btn color="primary" unelevated no-caps icon="spa" label="Comenzar cuestionario" @click="openPerfume"/></section>
<section v-if="samplesReady&&sampleSummary.show_home" class="wrap samples-entry"><div><span class="eyebrow">CONOCE ANTES DE ELEGIR</span><h2>{{sampleSummary.title}}</h2><p>{{sampleSummary.intro}}</p></div><q-btn color="primary" outline no-caps icon="science" label="Ver mostradores" @click="openSamples"/></section>
<section v-if="giftEnabled&&gifts.settings.show_home" class="wrap gifts-home"><div><span class="eyebrow">DETALLES QUE INSPIRAN</span><h2>{{gifts.settings.title}}</h2><p>{{gifts.settings.intro}}</p></div><q-btn unelevated no-caps color="primary" icon="redeem" label="Arma tu regalo" @click="openGifts"/></section>
<section v-if="assistantReady&&assistant.show_home" class="wrap beauty-home"><div><span class="eyebrow">ENCUENTRA TU PRÓXIMO FAVORITO</span><h2>{{assistant.title}}</h2><p>Explora perfumes, regalos y cuidado personal con recomendaciones del catálogo.</p></div><q-btn unelevated no-caps color="primary" icon="auto_awesome" label="Encontrar productos" @click="assistantOpen=true"/></section>
<section v-if="appearance.show_products&&featuredProducts.length" class="wrap home-featured"><div class="section-heading"><div><span class="eyebrow">SELECCIÓN DE ANDREA</span><h2>Descubre nuestros productos</h2></div><a href="/catalogo" class="outline" @click.prevent="go('/catalogo')">Ver todo →</a></div><div class="products"><article v-for="p in featuredProducts" :key="p.id" class="product"><button v-tilt class="product-image" @click="openPost(p)" :aria-label="'Ver '+p.title"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else class="placeholder">✧</span><span v-if="p.video_url" class="media-video-badge"><q-icon name="play_circle" size="17px"/> Video</span><span v-if="imageCount(p)>1" class="photo-count"><q-icon name="collections" size="14px"/> {{imageCount(p)}} fotos</span></button><div class="product-body"><small>{{p.category}}</small><h3>{{p.title}}</h3><button class="outline full" @click="openPost(p)">Ver detalles →</button><button type="button" class="inquiry-save" :class="{saved:isSaved(p)}" :aria-label="(isSaved(p)?'Quitar de mi lista: ':'Añadir a mi lista: ')+p.title" :aria-pressed="isSaved(p)" @click="toggleInquiry(p)"><q-icon :name="isSaved(p)?'favorite':'favorite_border'" size="18px"/><span>{{isSaved(p)?'En mi lista':'Me interesa'}}</span></button></div></article></div></section>
<section v-if="appearance.show_promotions&&promotions.length" class="wrap home-featured home-promo"><div class="catalog-head"><div><span class="eyebrow">OPORTUNIDADES DE LA CAMPAÑA</span><h2>Promociones del momento</h2></div><a href="/catalogo?tipo=promotion" class="editorial-detail-link" @click.prevent="go('/catalogo?tipo=promotion')">Ver promociones <q-icon name="arrow_forward"/></a></div><div class="related-track"><article v-for="p in promotions" :key="p.id" class="editorial-product"><a v-tilt :href="'/producto/'+p.id" class="editorial-product-image" @click.prevent="openPost(p)"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else class="placeholder">✧</span></a><div class="editorial-product-copy"><span class="editorial-category">{{p.category}}</span><a :href="'/producto/'+p.id" class="editorial-product-title" @click.prevent="openPost(p)">{{p.title}}</a><button type="button" class="inquiry-save" :class="{saved:isSaved(p)}" :aria-label="(isSaved(p)?'Quitar de mi lista: ':'Añadir a mi lista: ')+p.title" :aria-pressed="isSaved(p)" @click="toggleInquiry(p)"><q-icon :name="isSaved(p)?'favorite':'favorite_border'" size="18px"/><span>{{isSaved(p)?'En mi lista':'Me interesa'}}</span></button></div></article></div></section>
<section v-if="reels.length" class="wrap home-reels"><div class="section-heading"><div><span class="eyebrow">YANBAL EN MOVIMIENTO</span><h2>Descubre nuestros videos</h2><p>Novedades, experiencias y productos en movimiento.</p></div><a href="/reels" class="outline" @click.prevent="go('/reels')">Ver todos los videos →</a></div><div class="reel-teasers"><a v-for="p in reels.slice(0,4)" :key="p.id" :href="'/reels?video='+p.id" class="reel-teaser" @click.prevent="go('/reels?video='+p.id)"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"/><div v-else class="reel-teaser-placeholder"><q-icon name="movie" size="48px"/></div><span class="reel-teaser-play"><q-icon name="play_arrow" size="30px"/></span><div class="reel-teaser-caption"><small>{{p.category}}</small><strong>{{p.title}}</strong></div></a></div></section>
<section v-if="team?.enabled" class="wrap team-home"><div class="team-home-icon" aria-hidden="true"><q-icon name="groups" size="42px"/></div><div><span class="eyebrow">EMPRENDE CON ANDREA</span><h2>{{team.title}}</h2><p>Conoce las condiciones y el proceso de incorporación a la venta independiente por catálogo.</p></div><a href="/equipo" class="primary" @click.prevent="go('/equipo')">Conocer el equipo ↗</a></section>
<Testimonials :request="request" :api="API" :products="posts" home/>
<section v-if="appearance.show_memories" class="wrap home-memories"><div class="section-heading"><div><span class="eyebrow">CELEBREMOS JUNTOS</span><h2>Últimos recuerdos y novedades</h2></div><a class="outline" href="/recuerdos" @click.prevent="go('/recuerdos')">Ver nuestra historia →</a></div><div v-if="latestMemories.length" class="memory-grid"><article v-for="p in latestMemories" :key="p.id" class="memory-card"><button v-tilt class="memory-image" @click="openPost(p)"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else>✦</span><span v-if="p.video_url" class="media-video-badge"><q-icon name="play_circle" size="17px"/> Video</span><span v-if="imageCount(p)>1" class="photo-count"><q-icon name="collections" size="14px"/> {{imageCount(p)}} fotos</span></button><div class="memory-body"><small>{{p.category}} · {{dateLabel(p.created_at)}}</small><h3>{{p.title}}</h3><p class="description">{{p.description}}</p><button class="text-link" @click="openPost(p)">Leer historia →</button></div></article></div><div v-else class="empty"><span>✧</span><h3>Una historia que seguimos construyendo</h3><p>Próximamente compartiremos aquí recuerdos y anuncios especiales.</p></div></section>
<section v-if="socialProfiles.length" class="wrap" style="text-align:center;padding-block:28px"><span class="eyebrow">SIGAMOS EN CONTACTO</span><h2>Encuéntranos en redes sociales</h2><div class="actions" style="justify-content:center;flex-wrap:wrap"><a v-for="n in socialProfiles" :key="n.key" :href="n.href" class="outline" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">{{n.mark}} </span>{{n.label}} ↗</a></div></section>
</template>
<template v-if="route==='/recuerdos'"><section class="page-banner story-banner"><span class="eyebrow">EL CAMINO DE ANDREA</span><h1>{{appearance.memories_title}}</h1><p>{{appearance.memories_description}}</p></section><section class="wrap"><div class="section-heading"><div><span class="eyebrow">NUESTRO ÁLBUM</span><h2>Historias para compartir</h2></div><select v-model="memoryFilter" class="story-filter" aria-label="Filtrar recuerdos"><option>Todas</option><option v-for="c in memoryCategories" :key="c">{{c}}</option></select></div><p v-if="failure" class="error">{{failure}} <button class="text-button" @click="loadPublic">Reintentar</button></p><div v-else-if="loading" class="empty">Cargando historias…</div><div v-else-if="!memoryItems.length" class="empty"><span>✧</span><h3>Todavía no hay publicaciones en esta sección</h3><p>Los próximos recuerdos y anuncios aparecerán aquí.</p></div><div v-else class="memory-grid"><article v-for="p in memoryItems" :key="p.id" class="memory-card"><button v-tilt class="memory-image" @click="openPost(p)"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else>✦</span><span v-if="p.video_url" class="media-video-badge"><q-icon name="play_circle" size="17px"/> Video</span><span v-if="imageCount(p)>1" class="photo-count"><q-icon name="collections" size="14px"/> {{imageCount(p)}} fotos</span></button><div class="memory-body"><small>{{p.category}} · {{dateLabel(p.created_at)}}</small><h3>{{p.title}}</h3><p class="description">{{p.description}}</p><button class="text-link" @click="openPost(p)">Leer historia →</button></div></article></div></section></template>
<template v-if="route==='/catalogo'">
<section v-if="samplesReady&&sampleSummary.show_catalog" class="wrap samples-entry"><div><span class="eyebrow">CONOCE ANTES DE ELEGIR</span><h2>{{sampleSummary.title}}</h2><p>{{sampleSummary.intro}}</p></div><q-btn color="primary" outline no-caps icon="science" label="Ver mostradores" @click="openSamples"/></section>

<section v-if="perfumeReady&&perfumeFinder.settings.show_catalog" class="wrap perfume-entry perfume-entry-compact"><div><span class="eyebrow">PERFUME FINDER · TU ESENCIA</span><h2>{{perfumeFinder.settings.title}}</h2><p>{{perfumeFinder.settings.intro}}</p></div><q-btn color="primary" unelevated no-caps icon="spa" label="Comenzar cuestionario" @click="openPerfume"/></section>

<div v-if="season?.active" class="season-catalog-strip"><span>✦ {{season.kicker||season.name||'Temporada especial'}}</span><strong>{{season.title}}</strong><a href="/catalogo?tipo=promotion" @click.prevent="go('/catalogo?tipo=promotion')">Ver novedades →</a></div><section class="catalog-editorial"><div class="catalog-editorial-text"><span class="eyebrow">LA COLECCIÓN · YANBAL CON ANDREA</span><h1>{{appearance.catalog_title}}</h1><p>{{appearance.catalog_description}}</p><a class="catalog-digital" href="/revista" @click.prevent="go('/revista')"><q-icon name="auto_stories" size="21px"/> Abrir revista interactiva <q-icon name="arrow_outward"/></a></div><BannerCarousel :items="catalogBanners" :resolve-link="bannerHref" @navigate="go" :auto="appearance.autoplay" :motion="appearance.motion" variant="catalog"/></section>
<section id="catalogo" class="catalog wrap modern-catalog"><div class="catalog-head"><div><span class="eyebrow">ENCUENTRA TU ESENCIA</span><h2>Explora la colección</h2></div><span class="catalog-total">{{sortedCatalog.length}} producto(s)</span></div>
<div class="catalog-toolbar"><div class="catalog-tabs"><button v-for="(label,key) in {all:'Todo',product:'Productos',promotion:'Promociones'}" :key="key" :class="{active:filter===key}" @click="filter=key">{{label}}</button></div><label class="catalog-search"><q-icon name="search" size="22px"/><input v-model="search" placeholder="Buscar en la colección" aria-label="Buscar productos"></label><select v-model="catalogSort" aria-label="Orden de productos"><option value="recommended">Recomendados</option><option value="new">Más recientes</option><option value="name">Nombre A–Z</option></select></div>
<div class="catalog-categories" aria-label="Categorías"><button v-for="c in ['Todas',...categories]" :key="c" :class="{active:category===c}" @click="category=c">{{c}}</button></div>
<p v-if="failure" class="error" role="alert">{{failure}} <button class="text-button" @click="loadPublic">Reintentar</button></p><div v-else-if="loading" class="empty">Cargando colección…</div><div v-else-if="!sortedCatalog.length" class="empty"><span>✧</span><h3>No encontramos productos</h3><p>Prueba otra búsqueda o categoría.</p></div>
<div v-else class="products editorial-products"><article v-for="p in sortedCatalog" :key="p.id" class="editorial-product"><a v-tilt :href="'/producto/'+p.id" class="editorial-product-image" @click.prevent="openPost(p)"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else class="placeholder">✧</span><span v-if="p.video_url" class="media-video-badge"><q-icon name="play_circle" size="17px"/> Video</span><span v-if="p.featured" class="editorial-discount editorial-featured">Selección</span><span v-if="imageCount(p)>1" class="photo-count"><q-icon name="collections" size="14px"/> {{imageCount(p)}} fotos</span><span class="editorial-discover">Descubrir <q-icon name="arrow_outward"/></span></a><div class="editorial-product-copy"><span class="editorial-category">{{p.category}}</span><a :href="'/producto/'+p.id" class="editorial-product-title" @click.prevent="openPost(p)">{{p.title}}</a><p class="description">{{p.description}}</p><a class="editorial-detail-link" :href="'/producto/'+p.id" @click.prevent="openPost(p)">Ver producto <q-icon name="arrow_forward"/></a><button type="button" class="inquiry-save" :class="{saved:isSaved(p)}" :aria-label="(isSaved(p)?'Quitar de mi lista: ':'Añadir a mi lista: ')+p.title" :aria-pressed="isSaved(p)" @click="toggleInquiry(p)"><q-icon :name="isSaved(p)?'favorite':'favorite_border'" size="18px"/><span>{{isSaved(p)?'En mi lista':'Me interesa'}}</span></button></div></article></div></section>
</template>
<template v-if="route==='/reels'"><section class="wrap reels-route"><div class="reels-heading"><div><span class="eyebrow">YANBAL EN MOVIMIENTO</span><h1>Videos con Andrea</h1><p>Desliza hacia arriba para descubrir novedades y experiencias.</p></div><a class="outline" href="/catalogo" @click.prevent="go('/catalogo')">Explorar catálogo</a></div><p v-if="failure" class="error" role="alert">{{failure}} <button class="text-button" @click="loadPublic">Reintentar</button></p><div v-else-if="loading&&!reels.length" class="empty">Cargando videos…</div><ReelsFeed v-else :items="reels" :initial-id="reelStart()" :blocked="!!selected||inquiryOpen||!pwaOnline" :motion="appearance.motion" :contact="wa" :saved="isSaved" @open="openReelPost" @save="toggleInquiry"/></section></template>
<template v-if="route==='/regalos'"><p v-if="loading&&!publicLoaded" class="empty">Cargando regalos…</p><p v-else-if="failure&&!publicLoaded" class="error">{{failure}} <button @click="loadPublic">Reintentar</button></p><GiftPage v-else-if="giftEnabled" :config="gifts" :posts="posts" :ids="giftIds" :draft="giftDraft" :notice="giftNotice" @update:draft="giftDraft=$event" :whatsapp="settings.whatsapp" :share-link="productShareLink" @update:ids="giftIds=$event;giftNotice=''" @product="openPost" @navigate="go"/><div v-else class="empty">El espacio de regalos no está disponible en este momento. <a href="/catalogo" @click.prevent="go('/catalogo')">Explorar catálogo</a></div></template>
<template v-if="route==='/equipo'"><div v-if="loading&&!team" class="empty">Cargando información…</div><TeamPage v-else :team="team" :contact="teamContact" @navigate="go"/></template>
<template v-if="route==='/revista'"><section class="wrap magazine-route"><div class="magazine-route-heading"><div><span class="eyebrow">COLECCIÓN DIGITAL · YANBAL CON ANDREA</span><h1>Explora nuestra revista</h1><p>Desliza las páginas y encuentra tus favoritos. Consulta cada producto directamente con Andrea.</p></div><a class="outline" href="/catalogo" @click.prevent="go('/catalogo')">Volver al catálogo</a></div><p v-if="failure" class="error" role="alert">{{failure}} <button class="text-button" @click="loadPublic">Reintentar</button></p><div v-else-if="loading" class="empty">Cargando revista…</div><DigitalCatalog v-else :items="magazinePosts" :brand="settings.business_name" :logo="appearance.logo_url" :tagline="appearance.tagline" :accent="appearance.accent" :dark="appearance.dark" :background="appearance.background" :contact="wa" :saved="isSaved" @open="openPost" @save="toggleInquiry"/></section></template>
<template v-if="productRoute"><section class="wrap product-page">
<nav class="product-crumbs" aria-label="Ruta de navegación"><a href="/" @click.prevent="go('/')">Inicio</a><q-icon name="chevron_right"/><a href="/catalogo" @click.prevent="go('/catalogo')">Catálogo</a><q-icon name="chevron_right"/><span>{{currentProduct?.category||'Producto'}}</span></nav>
<p v-if="failure" class="error">{{failure}} <button class="text-button" @click="loadPublic">Reintentar</button></p><div v-else-if="loading&&!currentProduct" class="empty">Cargando producto…</div><div v-else-if="!currentProduct" class="empty"><h3>Producto no disponible</h3><a href="/catalogo" class="outline" @click.prevent="go('/catalogo')">Volver al catálogo</a></div>
<template v-else>
<ProductPresentation v-if="presentationOpen&&imageCount(currentProduct)" :images="postImages(currentProduct)" :title="currentProduct.title" :initial="activePhoto" :motion="appearance.motion" @close="presentationOpen=false" @select="photoChanged"/>
<div class="commercial-detail" :key="currentProduct.id"><div class="commercial-gallery"><PhotoGallery v-if="imageCount(currentProduct)" :key="currentProduct.id" :images="postImages(currentProduct)" :title="currentProduct.title" :initial-index="activePhoto" @photo-change="photoChanged" commercial/><div v-else class="empty">Sin fotografías</div><ProductVideo v-if="currentProduct.video_url" :src="currentProduct.video_url" :data-analytics-video="currentProduct.id" :title="currentProduct.title" :poster="currentProduct.image_url"/></div>
<div class="commercial-copy"><div class="commercial-meta"><span class="eyebrow">{{currentProduct.category}}</span><q-btn flat round dense icon="share" aria-label="Compartir producto" @click="shareProduct(currentProduct)"/><a :href="facebookShare(productShareLink(currentProduct,activePhoto))" target="_blank" rel="noopener noreferrer" class="text-link" aria-label="Compartir producto en Facebook">Facebook ↗</a></div><h1>{{currentProduct.title}}</h1><p v-if="shareMessage" role="status" class="share-feedback">{{shareMessage}}</p><p class="inquiry-detail-note">Atención personalizada · Consulta directamente con Andrea.</p><q-btn v-if="imageCount(currentProduct)" outline no-caps icon="fullscreen" label="Experiencia de producto" class="premium-detail-button" @click="presentationOpen=true"/><div class="commercial-action"><div v-if="activePhotoUrl" class="consult-photo-context"><img :src="activePhotoUrl" :alt="'Foto seleccionada de '+currentProduct.title"/><div><strong>Foto seleccionada</strong><small>{{photoIndex(currentProduct,activePhoto)+1}} de {{imageCount(currentProduct)}} · Se incluirá su enlace en tu consulta.</small></div></div><a v-if="wa(currentProduct,activePhoto)" :href="wa(currentProduct,activePhoto)" :data-analytics-product="currentProduct.id" class="primary full" target="_blank" rel="noopener noreferrer"><q-icon name="chat" size="21px"/> Consultar por WhatsApp</a><PhotoShare v-if="activePhotoUrl" :src="activePhotoUrl" :title="currentProduct.title" :message="inquiryText(currentProduct,activePhoto)" :whatsapp="wa(currentProduct,activePhoto)" :social="true"/><button type="button" class="outline full inquiry-detail-save" :aria-pressed="isSaved(currentProduct)" @click="toggleInquiry(currentProduct)"><q-icon :name="isSaved(currentProduct)?'favorite':'favorite_border'"/> {{isSaved(currentProduct)?'Quitar de mi lista':'Guardar en mi lista'}}</button><button v-if="giftEnabled" type="button" class="outline full" @click="addGift(currentProduct)"><q-icon name="redeem"/> Añadir a mi regalo</button><a href="/catalogo" class="outline full" @click.prevent="go('/catalogo')">Seguir explorando</a><small>Consulta disponibilidad y condiciones directamente con Andrea.</small></div><details class="commercial-accordion" open><summary>Acerca del producto <q-icon name="expand_more"/></summary><p class="detail-description">{{currentProduct.description||'Consulta a Andrea para más información.'}}</p></details><details class="commercial-accordion"><summary>Información comercial <q-icon name="expand_more"/></summary><p>Categoría: {{currentProduct.category}}<br>{{types[currentProduct.kind]}}<br>Disponibilidad y condiciones por consulta directa.</p></details></div></div>
<Testimonials :key="currentProduct.id" :request="request" :api="API" :product-id="String(currentProduct.id)" :products="posts"/>
<section v-if="relatedProducts.length" class="related-collection"><div class="catalog-head"><div><span class="eyebrow">TAMBIÉN TE PUEDE INTERESAR</span><h2>Descubre más</h2></div><a href="/catalogo" class="editorial-detail-link" @click.prevent="go('/catalogo')">Ver colección <q-icon name="arrow_forward"/></a></div><div class="related-track"><article v-for="p in relatedProducts" :key="p.id" class="editorial-product"><a v-tilt :href="'/producto/'+p.id" class="editorial-product-image" @click.prevent="openPost(p)"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else class="placeholder">✧</span></a><div class="editorial-product-copy"><span class="editorial-category">{{p.category}}</span><a :href="'/producto/'+p.id" class="editorial-product-title" @click.prevent="openPost(p)">{{p.title}}</a><button type="button" class="inquiry-save" :class="{saved:isSaved(p)}" :aria-label="(isSaved(p)?'Quitar de mi lista: ':'Añadir a mi lista: ')+p.title" :aria-pressed="isSaved(p)" @click="toggleInquiry(p)"><q-icon :name="isSaved(p)?'favorite':'favorite_border'" size="18px"/><span>{{isSaved(p)?'En mi lista':'Me interesa'}}</span></button></div></article></div></section>
</template></section></template>
<section v-if="appearance.show_contact" class="contact wrap"><div><span class="eyebrow">ESTAMOS PARA TI</span><h2>{{appearance.contact_title}}</h2><p>{{appearance.contact_description}}</p></div><a v-if="wa()" :href="wa()" class="primary" target="_blank" rel="noopener">Escribir a Andrea ↗</a></section>
</main>
<main v-else class="admin-workspace">
<section v-if="!token" class="admin-login-wrap">
 <q-card flat bordered class="admin-login-card">
  <q-card-section><span class="eyebrow">ACCESO PRIVADO</span><h1>Panel de Andrea</h1><p>Gestiona tu espacio, a tu manera.</p></q-card-section>
  <q-card-section><p v-if="failure" class="error" role="alert">{{failure}}</p><form class="admin-form" @submit.prevent="login"><template v-if="!requires2fa"><label>Correo electrónico<input v-model="email" type="email" required autocomplete="username"></label><label>Contraseña<input v-model="password" type="password" required autocomplete="current-password"></label></template><template v-else><p>Ingresa el código de tu aplicación autenticadora o uno de tus códigos de recuperación.</p><label>Código de verificación<input v-model.trim="loginCode" autocomplete="one-time-code" maxlength="23" required autocapitalize="characters" spellcheck="false"></label><q-btn flat no-caps label="Volver al inicio de sesión" :disable="busy" @click="resetLogin"/></template><q-btn color="primary" unelevated no-caps type="submit" :loading="busy" :label="requires2fa?'Verificar acceso':'Iniciar sesión'" icon-right="arrow_forward" class="full-width"/></form></q-card-section>
 </q-card>
</section>
<div v-else class="admin-shell">
 <aside :class="['admin-sidebar',{opened:mobileMenu}]">
  <div class="admin-side-brand"><span class="admin-monogram">A</span><div><strong>Andrea</strong><small>Gestión de contenido</small></div></div>
  <div class="admin-nav-caption">MI ESPACIO</div>
  <q-list class="admin-navigation"><q-item v-for="item in adminNav" :key="item.key" clickable :active="tab===item.key" active-class="admin-nav-active" @click="switchAdmin(item.key)"><q-item-section avatar><q-icon :name="item.icon" size="21px"/></q-item-section><q-item-section>{{item.label}}</q-item-section></q-item></q-list>
  <div class="admin-side-bottom"><q-separator dark/><q-item clickable tag="a" href="/" target="_blank" rel="noopener"><q-item-section avatar><q-icon name="open_in_new" size="20px"/></q-item-section><q-item-section>Ver mi sitio</q-item-section></q-item><q-item clickable @click="signout"><q-item-section avatar><q-icon name="logout" size="20px"/></q-item-section><q-item-section>Cerrar sesión</q-item-section></q-item><small>YANBAL CON ANDREA · V4.3.0</small></div>
 </aside>
 <button v-if="mobileMenu" class="admin-backdrop" aria-label="Cerrar menú" @click="mobileMenu=false"></button>
 <section class="admin-content">
  <div class="admin-toolbar"><div class="admin-breadcrumb"><q-btn class="admin-mobile-toggle" flat round dense icon="menu" aria-label="Abrir menú" @click="mobileMenu=!mobileMenu"/><span>Administración</span><q-icon name="chevron_right"/><strong>{{activeModule.label}}</strong></div><q-btn flat round icon="refresh" aria-label="Actualizar datos" :loading="adminLoading" :disable="busy||editing" @click="loadAdmin"/><q-btn outline no-caps icon="logout" label="Salir" class="admin-desktop-exit" @click="signout"/></div>
  <div class="admin-page-title"><div><span class="eyebrow">YANBAL CON ANDREA</span><h1>{{tab==='dashboard'?'Tu espacio de gestión':activeModule.label}}</h1><p>{{tab==='dashboard'?'Administra tu catálogo, comparte tus historias y mantén tu página al día.':tab==='settings'?'Edita los datos de contacto y la información comercial.':'Organiza y actualiza el contenido que tus visitantes pueden ver.'}}</p></div><q-btn v-if="tab!=='dashboard'&&tab!=='settings'&&tab!=='banners'&&tab!=='appearance'&&tab!=='campaign'&&tab!=='media'&&tab!=='magazine'&&tab!=='analytics'&&tab!=='campaigns'&&tab!=='trash'&&tab!=='security'&&tab!=='reels'&&tab!=='season'&&tab!=='team'&&tab!=='testimonials'&&tab!=='music'&&tab!=='assistant'&&tab!=='gifts'&&tab!=='system'&&tab!=='marketing'&&tab!=='perfume'&&tab!=='samples'&&tab!=='social'&&!editing" color="primary" unelevated no-caps icon="add" :label="tab==='product'?'Nuevo producto':tab==='promotion'?'Nueva promoción':tab==='announcement'?'Nuevo anuncio':tab==='news'?'Nuevo recuerdo':'Nueva publicación'" @click="newPost" :disable="busy"/></div>
  <q-linear-progress v-if="adminLoading||busy" indeterminate color="primary" class="admin-loading"/>
  <p v-if="failure" role="alert" class="error">{{failure}}</p><p v-if="notice" role="status" class="success">{{notice}}</p>
  <template v-if="tab==='dashboard'">
   <div class="admin-metrics"><q-card v-for="metric in dashboardStats" :key="metric.key" flat bordered class="admin-metric"><q-card-section><div class="metric-top"><span class="metric-icon"><q-icon :name="metric.icon" size="23px"/></span><q-btn flat round dense icon="arrow_outward" :aria-label="'Ver '+metric.label" @click="openMetric(metric.key)"/></div><strong>{{adminLoading&&!adminPosts.length?'—':metric.n}}</strong><span>{{metric.label}}</span></q-card-section></q-card></div>
   <div class="admin-dashboard-grid">
    <q-card flat bordered class="admin-surface"><q-card-section><h2>Accesos rápidos</h2><p>Publica algo nuevo en pocos pasos.</p><div class="admin-quick-grid"><q-btn v-for="x in [{key:'product',label:'Nuevo producto',icon:'add_box'},{key:'promotion',label:'Nueva promoción',icon:'sell'},{key:'news',label:'Nuevo recuerdo',icon:'add_photo_alternate'},{key:'announcement',label:'Nuevo anuncio',icon:'campaign'},{key:'banners',label:'Cambiar portada',icon:'view_carousel'},{key:'appearance',label:'Personalizar web',icon:'palette'}]" :key="x.key" outline no-caps stack :icon="x.icon" :label="x.label" @click="['banners','appearance'].includes(x.key)?switchAdmin(x.key):quickCreate(x.key)"/></div></q-card-section></q-card>
    <q-card flat bordered class="admin-surface"><q-card-section><h2>Estado del contenido</h2><p>Publicaciones visibles frente al total registrado.</p><div class="admin-progress-value">{{Math.round(publishingPercent*100)}}<span>%</span></div><q-linear-progress rounded size="9px" :value="publishingPercent" color="positive" track-color="grey-3"/><div class="admin-progress-caption"><span>{{adminPosts.filter(isVisible).length}} visibles</span><span>{{adminPosts.filter(p=>!p.published).length}} borradores · {{adminPosts.filter(p=>p.published&&!isVisible(p)).length}} fuera de vigencia</span></div><q-btn flat no-caps color="primary" label="Ver publicaciones" icon-right="arrow_forward" @click="switchAdmin('all')"/></q-card-section></q-card>
   </div>
   <q-card flat bordered class="admin-surface"><q-card-section><div class="admin-section-title"><h2>Actividad reciente</h2><q-btn flat no-caps color="primary" label="Ver todas" @click="switchAdmin('all')"/></div><p v-if="!recentPosts.length">Todavía no hay publicaciones.</p><div v-for="p in recentPosts" :key="p.id" class="admin-record"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else class="admin-thumb-empty"><q-icon name="image" size="22px"/></span><div class="admin-record-info"><strong>{{p.title}}</strong><small>{{p.category}} · {{dateLabel(p.updated_at)}}</small></div><q-badge rounded :color="postStateColor(p)" :label="postState(p)"/><q-btn flat round dense icon="edit" :aria-label="'Editar '+p.title" @click="editFromDashboard(p)"/></div></q-card-section></q-card>
  </template>
  <BannerAdmin v-else-if="tab==='banners'" :request="request" :posts="adminPosts" @changed="loadBanners"/>
  <AnalyticsAdmin v-else-if="tab==='analytics'" :request="request"/>
  <section v-else-if="tab==='magazine'" class="admin-surface magazine-admin"><div class="magazine-admin-header"><div><h2>Tu revista digital</h2><p>Se genera con los productos y promociones visibles. Para cambiar el contenido, edita tus publicaciones. Los borradores y recuerdos no se incluyen.</p></div><a class="outline" href="/revista" target="_blank" rel="noopener noreferrer">Abrir revista pública ↗</a></div><p v-if="adminLoading">Cargando publicaciones…</p><DigitalCatalog v-else :items="adminMagazinePosts" :brand="settings.business_name" :logo="appearance.logo_url" :tagline="appearance.tagline" :accent="appearance.accent" :dark="appearance.dark" :background="appearance.background" preview/></section>
  <MediaLibrary v-else-if="tab==='media'" :request="request" @working="mediaBusy=$event"/>
  <ConsultantSamples v-else-if="tab==='samples'" :request="request" @working="busy=$event"/>
  <PerfumeFinderAdmin v-else-if="tab==='perfume'" :request="request" :posts="adminPosts" @saved="perfumeSaved" @working="busy=$event"/>
  <MarketingStudio v-else-if="tab==='marketing'" :posts="adminPosts" :brand="config.business_name" :appearance="appearance"/>
   <SocialAdmin v-else-if="tab==='social'" :request="request" :config="config" :posts="adminPosts" @saved="socialSaved" @working="mediaBusy=$event"/>
  <SystemAdmin v-else-if="tab==='system'" :request="request" @navigate="switchAdmin"/>
  <GiftAdmin v-else-if="tab==='gifts'" :request="request" :posts="adminPosts" @saved="giftSaved" @working="busy=$event"/>
  <AssistantAdmin v-else-if="tab==='assistant'" :request="request" @saved="assistantSaved" @working="busy=$event"/>
  <MusicAdmin v-else-if="tab==='music'" :request="request" @saved="musicSaved" @working="busy=$event"/>
  <TestimonialsAdmin v-else-if="tab==='testimonials'" :request="request" :api="API" :token="token" @working="busy=$event"/>
  <TeamAdmin v-else-if="tab==='team'" :request="request" :current="team" @saved="teamSaved" @working="busy=$event" @reload="loadTeam"/>
  <SeasonAdmin v-else-if="tab==='season'" :request="request" @saved="seasonSaved" @working="busy=$event"/>
  <ReelsAdmin v-else-if="tab==='reels'" :request="request" :posts="adminPosts" :loading="adminLoading" @working="busy=$event" @changed="loadAdmin();loadPublic()" @edit="editFromDashboard" @create="quickCreate('news')"/>
  <SecurityAdmin v-else-if="tab==='trash'||tab==='security'" :key="tab" :mode="tab" :request="request" @changed="loadAdmin();loadPublic()" @working="busy=$event" @signed-out="logout();failure='Configuración de seguridad actualizada. Ingresa nuevamente.'"/>
  <CampaignManager v-else-if="tab==='campaigns'" :request="request" :posts="adminPosts" :posts-loading="adminLoading" @changed="loadAdmin();loadPublic()" @working="busy=$event"/>
  <CampaignImport v-else-if="tab==='campaign'" :request="request" @changed="loadAdmin();loadPublic()" @working="busy=$event"/>
  <AppearanceAdmin v-else-if="tab==='appearance'" :request="request" :current="appearance" :load-error="appearanceError" :banners="homeBanners" @saved="appearanceSaved" @reload="loadAppearance"/>
  <q-card v-else-if="tab==='settings'" flat bordered class="admin-surface"><q-card-section><h2>Identidad y contacto</h2><p>Los cambios se reflejan en tu página pública.</p><form @submit.prevent="saveSettings"><div class="fields"><label>Nombre comercial<input v-model="config.business_name" maxlength="100" required></label><label>WhatsApp con código de país<input v-model="config.whatsapp" maxlength="20" placeholder="591XXXXXXXX"></label><p class="wide">La frase de bienvenida y el diseño se editan en <button type="button" class="text-button" @click="switchAdmin('appearance')">Personalización</button>.</p><p class="wide">El catálogo digital se genera automáticamente desde <button type="button" class="text-button" @click="switchAdmin('magazine')">Catálogo interactivo</button>. No necesitas un enlace externo.</p><p class="wide">Los enlaces de Facebook, Instagram y TikTok se gestionan en <button type="button" class="text-button" @click="switchAdmin('social')">Redes sociales</button>.</p></div><q-btn color="primary" unelevated no-caps type="submit" icon="save" label="Guardar configuración" :loading="busy"/></form></q-card-section></q-card>
  <q-card v-else-if="editing" flat bordered class="admin-surface publication-editor">
 <q-card-section class="editor-heading"><div class="admin-section-title"><div><span class="eyebrow">{{form.id?'ACTUALIZAR CONTENIDO':'CREAR CONTENIDO'}}</span><h2>{{form.id?'Editar publicación':'Nueva publicación'}}</h2><p>Organiza tus fotos, escribe el contenido y elige cómo publicarlo.</p></div><q-btn outline no-caps icon="close" label="Cancelar" :disable="busy" @click="cancelEdit"/></div></q-card-section>
 <q-card-section><form @submit.prevent="save('current')">
 <div class="editor-layout">
  <div class="editor-main">
   <section class="editor-block"><div class="editor-block-title"><span class="editor-step">1</span><div><h3>Información de la publicación</h3><p>El contenido que verán tus visitantes.</p></div></div><div class="fields editor-fields">
    <label>Tipo<select v-model="form.kind" @change="changeKind" :disabled="busy"><option v-for="(name,key) in types" :key="key" :value="key">{{name}}</option></select></label>
    <label>Categoría<select v-model="form.category" :disabled="busy"><option v-for="c in (form.kind==='news'?memoryCategories:categories)" :key="c">{{c}}</option></select></label>
    <label class="wide">Título<input v-model="form.title" required maxlength="150" :disabled="busy" placeholder="Escribe un título claro y atractivo"><small class="editor-counter">{{form.title.length}}/150</small></label>
    <label class="wide">Descripción<textarea v-model="form.description" rows="6" maxlength="10000" :disabled="busy" placeholder="Cuenta la historia o describe las características del producto…"></textarea><small class="editor-counter">{{form.description.length}}/10000</small></label>
    <p v-if="form.kind!=='news'" class="wide inquiry-editor-note"><q-icon name="info_outline"/> Catálogo de consulta: sube las fotos y añade el nombre. La descripción es opcional. No incluyas precios en los textos ni en las imágenes.</p>
   </div></section>
   <section class="editor-block"><div class="editor-block-title"><span class="editor-step">2</span><div><h3>Galería de fotografías</h3><p>{{gallery.length}} de {{MAX_IMAGES}} imágenes · La primera será la portada.</p></div></div>
    <div :class="['gallery-drop',{dragging}]" @dragover.prevent="dragging=true" @dragleave.prevent="dragging=false" @drop.prevent="dropFiles">
     <q-icon name="add_photo_alternate" size="36px"/><strong>Añade varias fotografías</strong><span>Arrastra archivos aquí o selecciónalos desde tu dispositivo.</span><q-btn outline no-caps color="primary" icon="collections" label="Seleccionar fotografías" :disable="busy||gallery.length>=MAX_IMAGES" @click="fileInput?.click()"/><q-btn flat no-caps color="primary" icon="perm_media" label="Elegir de la biblioteca" :disable="busy||mediaBusy||gallery.length>=MAX_IMAGES" @click="mediaPicker=mediaPicker==='image'?'':'image'"/><small>JPG, PNG o WebP · Hasta 5 MB por imagen</small>
     <input ref="fileInput" class="gallery-file-input" type="file" multiple accept="image/jpeg,image/png,image/webp" :disabled="busy||gallery.length>=MAX_IMAGES" @change="chooseFiles" aria-label="Seleccionar fotografías"/>
    </div>
    <div v-if="gallery.length" class="editor-gallery-grid"><article v-for="(item,i) in gallery" :key="item.id" class="editor-photo"><div class="editor-photo-image"><img :src="item.url" :alt="'Fotografía '+(i+1)"><span class="editor-photo-index">{{i===0?'Portada':i+1}}</span></div><div class="editor-photo-tools"><q-btn flat round dense icon="arrow_back" :aria-label="'Mover foto '+(i+1)+' a la izquierda'" :disable="busy||i===0" @click="moveImage(i,i-1)"/><q-btn flat round dense icon="arrow_forward" :aria-label="'Mover foto '+(i+1)+' a la derecha'" :disable="busy||i===gallery.length-1" @click="moveImage(i,i+1)"/><q-btn flat round dense color="negative" icon="delete_outline" :aria-label="'Quitar foto '+(i+1)" :disable="busy" @click="removeGalleryImage(i)"/></div><q-btn v-if="i>0" flat no-caps dense color="primary" label="Usar como portada" :disable="busy" @click="moveImage(i,0)"/><span v-else class="editor-cover-label">Imagen principal</span></article></div>
    <MediaLibrary v-if="mediaPicker==='image'" :request="request" mode="image" @select="pickMedia" @working="mediaBusy=$event"/>
   </section>
   <section class="editor-block"><div class="editor-block-title"><span class="editor-step">3</span><div><h3>Video opcional</h3><p>Añade una presentación, demostración o recuerdo en movimiento.</p></div></div><ProductVideo v-if="videoChoice" :src="videoChoice.url" :title="videoChoice.title"/><div class="media-editor-actions"><q-btn outline no-caps color="primary" icon="video_library" :disable="busy||mediaBusy" :label="videoChoice?'Cambiar video':'Añadir video'" @click="mediaPicker=mediaPicker==='video'?'':'video'"/><q-btn v-if="videoChoice" flat no-caps color="negative" icon="delete_outline" label="Quitar video" :disable="busy||mediaBusy" @click="clearVideo"/></div><MediaLibrary v-if="mediaPicker==='video'" :request="request" mode="video" @select="pickMedia" @working="mediaBusy=$event"/></section>
  </div>
  <aside class="editor-side"><section class="editor-block"><div class="editor-block-title"><span class="editor-step">4</span><div><h3>Publicación</h3><p>Decide cuándo mostrarla.</p></div></div><label class="check"><input type="checkbox" v-model="form.published" :disabled="busy"> Habilitada para publicar (según vigencia)</label><label class="check"><input type="checkbox" v-model="form.featured" :disabled="busy"> Destacar en el sitio</label><p class="muted" v-if="form.id">La programación de fechas se administra en Gestionar campañas.</p><q-badge rounded :color="form.published?'positive':'grey-7'" :label="form.published?'Habilitada al guardar':'Borrador'"/></section>
   <section class="editor-block"><h3>Vista previa de tarjeta</h3><div class="editor-card-preview"><div class="editor-preview-image"><img v-if="coverPreview" :src="coverPreview" alt="Vista previa de portada"><q-icon v-else name="image" size="36px" color="grey-5"/><span v-if="gallery.length>1" class="photo-count">+{{gallery.length-1}} fotos</span></div><div class="editor-preview-text"><small>{{form.category}}</small><strong>{{form.title||'Título de la publicación'}}</strong><p>{{form.description||'La descripción aparecerá aquí.'}}</p><b v-if="form.kind!=='news'">Consultar con Andrea</b></div></div></section>
  </aside>
 </div>
 <div class="editor-action-bar"><span>{{gallery.length}} fotografía(s) seleccionada(s)</span><q-btn flat no-caps label="Cancelar" :disable="busy" @click="cancelEdit"/><q-btn outline no-caps color="primary" icon="save" label="Guardar borrador" :loading="busy&&!form.published" :disable="busy" type="submit" @click="form.published=false"/><q-btn color="primary" unelevated no-caps icon="publish" label="Publicar" :loading="busy&&form.published" :disable="busy" type="submit" @click="form.published=true"/></div>
 </form></q-card-section></q-card>
 <q-card v-else flat bordered class="admin-surface"><q-card-section><div class="admin-list-tools"><label>Buscar<input v-model="adminSearch" @input="adminPage=1" placeholder="Título, descripción o categoría"></label><label>Estado<select v-model="adminStatus" @change="adminPage=1"><option value="all">Todos los estados</option><option value="published">Visibles</option><option value="scheduled">Programadas / no vigentes</option><option value="draft">Borradores</option></select></label></div><div class="admin-section-title"><h2>Publicaciones</h2><span class="muted">{{visibleAdminPosts.length}} resultados</span></div><div v-if="!visibleAdminPosts.length&&!adminLoading" class="admin-empty"><q-icon name="folder_open" size="38px" color="grey-6"/><h3>No hay publicaciones en esta vista</h3><p>Prueba otros filtros o crea una publicación nueva.</p></div><div v-for="p in pagePosts" :key="p.id" class="admin-record"><img v-if="p.image_url" :src="p.image_url" :alt="p.title" loading="lazy" decoding="async"><span v-else class="admin-thumb-empty"><q-icon name="image" size="22px"/></span><div class="admin-record-info"><strong>{{p.title}}</strong><small>{{p.category}} · {{imageCount(p)}} foto(s)</small><small>{{dateLabel(p.updated_at)}}<template v-if="p.featured"> · Destacada</template></small><small v-if="p.campaign_name||p.visible_from||p.visible_until">{{p.campaign_name||'Vigencia individual'}}<template v-if="p.visible_from||p.visible_until"> · {{p.visible_from||'Sin inicio'}} — {{p.visible_until||'Sin fin'}}</template></small></div><q-badge rounded :color="postStateColor(p)" :label="postState(p)"/><div class="admin-record-actions"><q-btn outline no-caps dense icon="edit" label="Editar" :disable="busy" @click="edit(p)"/><q-btn flat no-caps dense :icon="p.published?'visibility_off':'visibility'" :label="p.published?'Ocultar':'Publicar'" :disable="busy" @click="togglePublished(p)"/><q-btn flat round dense color="negative" icon="delete_outline" :aria-label="'Eliminar '+p.title" :disable="busy" @click="remove(p)"/></div></div><div v-if="adminPageCount>1" class="admin-pagination"><q-pagination v-model="adminPage" :max="adminPageCount" :max-pages="5" direction-links color="primary"/></div></q-card-section></q-card>
 </section>
</div>
</main>
<footer v-if="!admin"><div><strong>{{settings.business_name}}</strong><small v-if="appearance.footer_text">{{appearance.footer_text}}</small></div><div class="footer-links"><a v-for="n in socialProfiles" :key="n.key" :href="n.href" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">{{n.mark}} </span>{{n.label}} ↗</a><a :href="facebookShare('https://yambalcontigo.vercel.app/')" target="_blank" rel="noopener noreferrer">Compartir página ↗</a><a href="/admin" @click.prevent="navigate(true)">Administración</a></div><button v-if="!admin" type="button" class="analytics-privacy" @click="changeAnalytics">{{analyticsOff?'Activar estadísticas anónimas':'Desactivar estadísticas anónimas'}}</button></footer>
<Teleport to="body"><div v-if="selected" class="overlay detail-overlay" @click.self="selected=null"><article class="modal detail-modal" role="dialog" aria-modal="true" :aria-label="selected.title"><div class="detail-topbar"><span>{{selected.kind==='news'?'Historia':'Detalle del producto'}}</span><button ref="detailClose" class="close" aria-label="Cerrar detalles" @click="selected=null">×</button></div><div class="detail-layout"><PhotoGallery v-if="detailImages.length" :key="selected.id" :images="detailImages" :title="selected.title"/><div class="modal-body detail-copy"><span class="eyebrow">{{selected.kind==='news'?selected.category:types[selected.kind]}}</span><p v-if="selected.kind==='news'" class="story-date">{{dateLabel(selected.created_at)}}</p><h2>{{selected.title}}</h2><p class="detail-description">{{selected.description}}</p><ProductVideo v-if="selected.video_url" :src="selected.video_url" :data-analytics-video="selected.id" :title="selected.title" :poster="selected.image_url"/><a v-if="selected.kind!=='news'&&wa(selected)" :href="wa(selected)" :data-analytics-product="selected.id" target="_blank" rel="noopener" class="primary full detail-contact">Consultar por WhatsApp ↗</a></div></div></article></div></Teleport>
<q-dialog v-model="inquiryOpen" position="right" :maximized="false" class="inquiry-dialog"><q-card class="inquiry-panel"><q-card-section class="inquiry-panel-head"><div><span class="eyebrow">ATENCIÓN PERSONALIZADA</span><h2>Mi lista de consulta</h2><p>Selecciona tus favoritos y conversa con Andrea.</p></div><q-btn flat round dense icon="close" aria-label="Cerrar lista" @click="inquiryOpen=false"/></q-card-section><q-card-section class="inquiry-panel-body"><p v-if="!publicLoaded">Cargando tus productos…</p><div v-else-if="!inquiryItems.length" class="inquiry-empty"><q-icon name="favorite_border" size="42px"/><h3>Todavía no tienes productos en tu lista</h3><p>Utiliza el botón «Me interesa» del catálogo.</p><button class="outline full" @click="inquiryOpen=false;go('/catalogo')">Explorar catálogo</button></div><template v-else><article v-for="p in inquiryItems" :key="p.id" class="inquiry-item"><img v-if="savedPhoto(p)" :src="savedPhoto(p)" :alt="p.title"/><div v-else class="inquiry-img-empty"><q-icon name="image"/></div><div><strong>{{p.title}}</strong><small>{{p.category}}</small><a :href="'/producto/'+p.id" @click.prevent="inquiryOpen=false;openPost(p)">Ver detalles</a></div><q-btn flat round dense icon="close" :aria-label="'Quitar '+p.title" @click="toggleInquiry(p)"/></article><label class="inquiry-note-label">Mensaje adicional (opcional)<textarea v-model="inquiryNote" rows="3" maxlength="500" placeholder="Escribe aquí tus preguntas…"/></label><p class="inquiry-editor-note">Esta lista es una consulta, no un pedido confirmado ni una compra. Andrea te informará de la disponibilidad y las condiciones.</p></template></q-card-section><q-card-section class="inquiry-panel-footer"><a v-if="inquiryLink" :href="inquiryLink" :data-analytics-products="inquiryItems.map(p=>p.id).join(',')" class="primary full" target="_blank" rel="noopener noreferrer"><q-icon name="chat"/> Consultar con Andrea por WhatsApp</a><p v-else-if="inquiryItems.length">El contacto de WhatsApp no está disponible en este momento.</p><button v-if="inquiryItems.length" class="outline full" @click="inquiryOpen=false">Seguir explorando</button></q-card-section></q-card></q-dialog>
</template>
