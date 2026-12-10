function searchCriteria(query,goal,category,norm){
 const tokens=norm(query).split(' ').filter(Boolean), joined=tokens.join(' ');
 const aliases=[['perfumeria',/\b(?:perfumes?|fragancias?|perfumeria|colonias?)\b/],['cuidado facial',/\b(?:cuidado facial|facial|rostro)\b/],['cuidado corporal',/\b(?:cuidado corporal|corporal|cuerpo)\b/],['maquillaje',/\b(?:maquillaje)\b/],['joyeria',/\b(?:joyeria|joyas?)\b/],['hogar',/\b(?:hogar)\b/]];
 const matches=aliases.filter(([,re])=>re.test(joined)), explicit=goal||category||null;
 const inferred=matches.length===1?matches[0][0]:null;
 const conflict=!!(explicit&&inferred&&explicit!==inferred)||matches.length>1;
 const selected=explicit||inferred;
 let remaining=joined;
 if(matches.length===1&&!conflict)remaining=remaining.replace(matches[0][1],' ');
 const stop=new Set(['quiero','busco','para','una','uno','con','del','las','los','que','por','algo','regalo','producto','productos','cuidado','de','el','la','un','me','gustaria']);
 const terms=remaining.split(' ').filter(w=>w.length>=2&&!stop.has(w)).slice(0,12);
 return {selected,conflict,terms};
}
export function recommend(posts,options={}){
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const words=v=>norm(v).split(' ').filter(Boolean);
 const groups={perfume:'perfumeria',face:'cuidado facial',body:'cuidado corporal',makeup:'maquillaje',jewelry:'joyeria',home:'hogar'};
 const choice=options.goal||'all';
 const criteria=searchCriteria(options.query,groups[choice],groups[options.category],norm);
 if(criteria.conflict)return [];
 const q=criteria.terms,category=criteria.selected;
 const descriptors={fresh:['citrico','citricos','fresco','fresca','acuatico','acuaticas'],woody:['madera','maderas','maderoso','maderosas','amaderado','amaderadas'],floral:['floral','florales','flores'],sweet:['dulce','dulces','vainilla','gourmand'],men:['hombre','masculino','masculina'],women:['mujer','femenino','femenina'],hydrate:['hidratar','hidratante','hidratacion','hidratantes'],repair:['reparador','reparadora','reparacion'],age:['antiarrugas','rejuvenecedora','rejuvenecedor','arrugas']};
 const selected=Array.isArray(options.traits)?options.traits.filter(k=>Object.hasOwn(descriptors,k)):[];const limit=Math.max(2,Math.min(6,Number(options.limit)||4));
 const seen=new Set(),results=[];
 for(const p of posts||[]){
  if(!p||!['product','promotion'].includes(p.kind)||p.effective_visible===false||p.published===false||p.deleted_at||!p.id||seen.has(String(p.id)))continue;
  seen.add(String(p.id));
  const cat=norm(p.category),title=norm(p.title),description=norm(p.description),tokens=new Set(words(title+' '+description+' '+cat));
  if(category&&cat!==category||choice==='offers'&&p.kind!=='promotion')continue;
  if(q.length&&!q.every(w=>tokens.has(w)||w.length>=4&&[...tokens].some(t=>t.startsWith(w))))continue;
  if(selected.some(k=>!descriptors[k].some(w=>tokens.has(w))))continue;
  const score=(q.reduce((n,w)=>n+(title.includes(w)?8:2),0))+selected.length*5+(p.featured?2:0)+(choice==='gift'&&p.kind==='promotion'?1:0);
  const reason=selected.length?'Coincide con las características descritas en el catálogo':q.length?'Coincide con tu búsqueda':choice==='offers'?'Promoción visible de la campaña':category?'Pertenece a '+p.category:choice==='gift'?'Opción del catálogo para explorar como regalo':'Disponible para consultar en el catálogo';
  results.push({post:p,reason,score});
 }
 return results.sort((a,b)=>b.score-a.score||String(a.post.title).localeCompare(String(b.post.title),'es')).slice(0,limit);
}
