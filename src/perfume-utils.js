export const aromas=[['citrus','Cítrico'],['woody','Amaderado'],['floral','Floral'],['sweet','Dulce / gourmand'],['herbal','Herbal'],['aquatic','Acuático'],['spicy','Especiado'],['amber','Ambarado']];
export const audiences=[['men','Masculino'],['women','Femenino'],['unisex','Unisex']];
export const occasions=[['daily','Uso diario'],['work','Trabajo'],['evening','Noche'],['special','Ocasión especial']];
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
export const isPerfume=p=>!!p&&['product','promotion'].includes(p.kind)&&norm(p.category)==='perfumeria'&&!p.deleted_at;
const allowed={aromas,audiences,occasions};
export const label=(k,id)=>allowed[k]?.find(x=>x[0]===id)?.[1]||'';
const explicit={aromas:{citrus:/\bcitric[oa]s?\b/,woody:/\b(?:maderosas?|maderosos?|amaderad[oa]s?)\b/,floral:/\bfloral(?:es)?\b/,sweet:/\b(?:dulces?|gourmand)\b/,herbal:/\bherbal(?:es)?\b/,aquatic:/\bacuatic[oa]s?\b/,spicy:/\bespeciad[oa]s?\b/,amber:/\bambarad[oa]s?\b/},audiences:{men:/\bmasculin[oa]s?\b/,women:/\bfemenin[oa]s?\b/,unisex:/\bunisex\b/}};
export function perfumeTags(post,profile){
 const description=norm(post.description),title=norm(post.title);
 // Avoid inferring claims from statements with negation or comparisons.
 const uncertain=/\b(?:sin|no|excepto|parecid[oa]|similar|a diferencia)\b/.test(description);
 const out={aromas:[],audiences:[],occasions:[]};
 if(!uncertain)for(const k of ['aromas','audiences'])out[k]=Object.entries(explicit[k]).filter(([,re])=>re.test(description)).map(([id])=>id);
 if(!out.audiences.length&&/\bhombre\b/.test(title))out.audiences=['men'];
 if(profile)for(const k of Object.keys(out)){const tags=Array.isArray(profile[k])?profile[k].filter(v=>allowed[k].some(x=>x[0]===v)):[];if(tags.length)out[k]=[...new Set(tags)];}
 return out;
}
export function findPerfumes(posts,profiles,preferences={},limit=4){
 const map=new Map((profiles||[]).map(p=>[String(p.post_id),p]));const seen=new Set(),items=[];
 const chosen=Object.keys(allowed).flatMap(k=>allowed[k].some(v=>v[0]===preferences[k])?[[k,preferences[k]]]:[]);
 for(const p of posts||[]){if(!isPerfume(p)||p.published===false||p.effective_visible===false||!p.id||seen.has(String(p.id)))continue;seen.add(String(p.id));const tags=perfumeTags(p,map.get(String(p.id)));
 const matches=chosen.filter(([k,v])=>tags[k].includes(v)||(k==='audiences'&&v!=='unisex'&&tags[k].includes('unisex')));
 const missing=chosen.filter(([k,v])=>!matches.some(m=>m[0]===k&&m[1]===v));
 items.push({post:p,tags,matches,missing});
 }
 items.sort((a,b)=>b.matches.length-a.matches.length||Number(!!b.post.featured)-Number(!!a.post.featured)||String(a.post.title).localeCompare(String(b.post.title),'es'));
 const n=Math.max(2,Math.min(6,Number(limit)||4));
 return {criteria:chosen.length,exact:items.filter(x=>!x.missing.length).slice(0,n),others:items.filter(x=>x.missing.length).slice(0,n),total:items.length};
}
