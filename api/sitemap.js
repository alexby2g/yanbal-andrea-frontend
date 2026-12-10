const SITE='https://yambalcontigo.vercel.app',BACKEND='https://yanbal-andrea-api.onrender.com';
export default async function handler(req,res){
 if(!['GET','HEAD'].includes(req.method))return res.status(405).end();
 try{
  const r=await fetch(BACKEND+'/api/bootstrap',{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error();const d=await r.json();if(!Array.isArray(d.posts))throw Error();
  const paths=['/','/catalogo','/revista','/reels','/recuerdos',...(d.team?.enabled?['/equipo']:[]),...(d.gifts?.settings?.enabled?['/regalos']:[]),...d.posts.filter(x=>x.kind!=='news'&&/^\d{1,18}$/.test(String(x.id))).map(x=>'/producto/'+x.id)];
  res.setHeader('Content-Type','application/xml; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, s-maxage=60');return res.status(200).send(req.method==='HEAD'?'':'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...new Set(paths)].map(path=>'<url><loc>'+SITE+path+'</loc></url>').join('')+'</urlset>');
 }catch{res.setHeader('Retry-After','120');return res.status(503).send('Sitemap temporalmente no disponible');}
}
