export const appearanceDefaults={
  "brand_suffix": "con Andrea",
  "tagline": "BELLEZA · HISTORIAS · INSPIRACIÓN",
  "welcome_kicker": "BIENVENIDOS A MI ESPACIO",
  "welcome_title": "Descubre tu belleza, a tu manera.",
  "welcome_description": "Soy Andrea. Este es un espacio para descubrir la belleza, compartir experiencias y celebrar cada logro de este camino junto a Yanbal.",
  "catalog_button": "Descubrir el catálogo",
  "memories_button": "Nuestra historia",
  "catalog_title": "Haz de la belleza tu sello personal.",
  "catalog_description": "Descubre aromas, texturas y pequeños detalles que hacen la diferencia.",
  "memories_title": "Recuerdos, logros y momentos especiales.",
  "memories_description": "Cada paso cuenta. Aquí celebramos las experiencias, reconocimientos, eventos y novedades que forman parte de nuestra historia.",
  "contact_title": "Conversemos sobre belleza.",
  "contact_description": "Consulta disponibilidad, precios y pedidos directamente con Andrea.",
  "footer_text": "Espacio independiente de belleza y venta por catálogo.",
  "accent": "#c64d32",
  "dark": "#4a2c26",
  "background": "#fdfaf6",
  "hero_start": "#fff8ef",
  "hero_end": "#f4dfce",
  "show_benefits": true,
  "show_links": true,
  "show_products": true,
  "show_promotions": true,
  "show_memories": true,
  "show_contact": true,
  "autoplay": true,
  "motion": true,
  "logo_url": "/brand/yanbal.webp",
  "custom_logo": false,
  "revision": ""
};
export const palettes=[
 {name:'Yanbal clásico',accent:'#c64d32',dark:'#4a2c26',background:'#fdfaf6',hero_start:'#fff8ef',hero_end:'#f4dfce'},
 {name:'Rosa editorial',accent:'#a43e62',dark:'#51243b',background:'#fff8fa',hero_start:'#fff2f6',hero_end:'#f2d6e1'},
 {name:'Dorado elegante',accent:'#94651f',dark:'#493621',background:'#fffcf4',hero_start:'#fff8e8',hero_end:'#efdfbd'},
 {name:'Terracota natural',accent:'#a74835',dark:'#493329',background:'#faf7f2',hero_start:'#f7ebdd',hero_end:'#e8c7b5'}
];
const hex=(x,f)=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)?x:f;
function luminance(s){const v=s.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return v[0]*.2126+v[1]*.7152+v[2]*.0722;}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function readable(background,preferred){return contrast(background,preferred)>=4.5?preferred:contrast(background,'#ffffff')>contrast(background,'#151515')?'#ffffff':'#151515';}
function heroReadable(a,b,d){return [d,'#ffffff','#151515'].sort((x,y)=>Math.min(contrast(y,a),contrast(y,b))-Math.min(contrast(x,a),contrast(x,b)))[0];}
export function themeVars(a){
 const accent=hex(a.accent,appearanceDefaults.accent),dark=hex(a.dark,appearanceDefaults.dark),bg=hex(a.background,appearanceDefaults.background),start=hex(a.hero_start,appearanceDefaults.hero_start),end=hex(a.hero_end,appearanceDefaults.hero_end);
 const heroText=contrast(dark,start)>=4.5&&contrast(dark,end)>=4.5?dark:heroReadable(start,end,dark);
 return {'--site-accent':accent,'--site-dark':dark,'--site-bg':bg,'--site-hero-start':start,'--site-hero-end':end,'--site-on-accent':readable(accent,'#ffffff'),'--site-on-dark':readable(dark,'#ffffff'),'--site-on-hero':heroText,'--site-on-bg':readable(bg,dark),'--site-accent-on-white':readable('#ffffff',accent),'--site-accent-on-bg':readable(bg,accent),'--site-dark-on-white':readable('#ffffff',dark)};
}
export function paletteWarning(a){const v=themeVars(a);return Math.min(contrast(v['--site-on-hero'],v['--site-hero-start']),contrast(v['--site-on-hero'],v['--site-hero-end']))<4.5;}
