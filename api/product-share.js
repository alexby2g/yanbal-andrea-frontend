const SITE='https://yambalcontigo.vercel.app';
const BACKEND='https://yanbal-andrea-api.onrender.com';
const BUCKET='https://pub-3c61abc49eb24af0ab8ba6773d33680f.r2.dev';
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function safeImage(value){try{const u=new URL(value);return u.origin===BUCKET&&!u.username&&!u.password?u.href:'';}catch{return '';}}
export default async function handler(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
 const id=typeof req.query.id==='string'?req.query.id:'',photo=typeof req.query.photo==='string'?req.query.photo:'1';
 if(!/^\d{1,18}$/.test(id)||! /^[1-8]$/.test(photo))return res.status(400).send('Enlace inválido.');
 let post=null,unavailable=false;
 try{
  const response=await fetch(BACKEND+'/api/posts',{signal:AbortSignal.timeout(20000),headers:{accept:'application/json'},redirect:'error'});
  if(!response.ok)throw Error('Backend unavailable');
  const posts=await response.json();
  if(!Array.isArray(posts))throw Error('Invalid response');
  post=posts.find(p=>String(p.id)===id&&p.kind!=='news')||null;
 }catch{unavailable=true;}
 const images=post?(Array.isArray(post.image_urls)&&post.image_urls.length?post.image_urls:[post.image_url]):[];
 const index=Number(photo)-1<images.length?Number(photo):1;
 const productImage=safeImage(images[index-1]),image=productImage||SITE+'/brand/social-cover-v1.png',imageAlt=productImage?post.title:'Yanbal con Andrea — Belleza, historias e inspiración';
 const title=post?String(post.title).slice(0,150)+' | Yanbal con Andrea':'Yanbal con Andrea';
 const description=post?'Descubre este producto y consulta disponibilidad directamente con Andrea por WhatsApp.':'Descubre nuestro catálogo y las novedades de Yanbal con Andrea.';
 const share=SITE+'/compartir/'+id+'/'+photo;
 const dest='/producto/'+id+'?foto='+index;
 res.setHeader('Content-Type','text/html; charset=utf-8');
 res.setHeader('Cache-Control',post?'public, max-age=0, s-maxage=60':'no-store');
 res.setHeader('X-Robots-Tag','noindex, follow');
 if(!post&&!unavailable)res.status(404);else res.status(200);
 if(req.method==='HEAD')return res.end();
 return res.send('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+escape(title)+'</title><meta name="description" content="'+escape(description)+'"><meta property="og:type" content="website"><meta property="og:site_name" content="Yanbal con Andrea"><meta property="og:title" content="'+escape(title)+'"><meta property="og:description" content="'+escape(description)+'"><meta property="og:url" content="'+escape(share)+'">'+(image?'<meta property="og:image" content="'+escape(image)+'"><meta property="og:image:secure_url" content="'+escape(image)+'"><meta property="og:image:alt" content="'+escape(imageAlt)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="'+escape(image)+'"><meta name="twitter:image:alt" content="'+escape(imageAlt)+'">'+(!productImage?'<meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">':'')+'':'')+'<link rel="canonical" href="'+escape(SITE+'/producto/'+id)+'"></head><body style="font-family:system-ui;text-align:center;padding:2rem;background:#fdfaf6;color:#4a2c26"><h1>'+escape(title)+'</h1>'+(productImage?'<img src="'+escape(image)+'" alt="'+escape(imageAlt)+'" style="max-width:100%;max-height:65vh;object-fit:contain">':'')+'<p>'+escape(description)+'</p><a href="'+escape(dest)+'">Ver producto en el catálogo</a><script>location.replace('+JSON.stringify(dest)+')</script></body></html>');
}
