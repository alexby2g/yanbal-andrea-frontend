// Strict bounded ZIP reader: only flat or nested PNG/WebP entries with a known five-digit prefix.
const MAX_FILE=1048576,MAX_ZIP=32*1024*1024,MAX_ENTRIES=32;
export const sampleCode=name=>String(name||'').split('/').pop().match(/^(\d{5})(?:[_. -]|$)/)?.[1]||'';
function crc32(bytes){let crc=0xffffffff;for(const b of bytes){crc^=b;for(let k=0;k<8;k++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}return (crc^0xffffffff)>>>0;}
export async function readSampleZip(file){
 if(file.size>MAX_ZIP)throw Error('ZIP de máximo 32 MB.');const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer),n=bytes.length;
 const u16=o=>v.getUint16(o,true),u32=o=>v.getUint32(o,true);
 let e=-1;for(let i=n-22;i>=Math.max(0,n-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===n){e=i;break;}
 if(e<0||u16(e+4)||u16(e+6)||u16(e+8)!==u16(e+10))throw Error('ZIP inválido o dividido.');
 const count=u16(e+10),cd=u32(e+16),cdsize=u32(e+12);if(!count||count>64||cd+cdsize!==e)throw Error('ZIP inválido o demasiado grande.');
 const entries=[],seen=new Set();let off=cd;
 for(let i=0;i<count;i++){if(off+46>e||u32(off)!==0x02014b50)throw Error('Directorio ZIP inválido.');
  const flags=u16(off+8),method=u16(off+10),crc=u32(off+16),compressed=u32(off+20),size=u32(off+24),nl=u16(off+28),xl=u16(off+30),cl=u16(off+32),local=u32(off+42);if(off+46+nl+xl+cl>e)throw Error('Nombre ZIP inválido.');
  const name=new TextDecoder().decode(bytes.subarray(off+46,off+46+nl));off+=46+nl+xl+cl;
  if(name.endsWith('/')||!/\.(png|webp)$/i.test(name)||name.startsWith('__MACOSX/'))continue;
  const code=sampleCode(name);if(!code||seen.has(code)||entries.length>=MAX_ENTRIES||!size||size>MAX_FILE||flags&1||![0,8].includes(method)||local+30>cd||u32(local)!==0x04034b50)throw Error('ZIP: archivo inválido, código repetido o tamaño superior a 1 MB.');
  const begin=local+30+u16(local+26)+u16(local+28);if(begin+compressed>cd)throw Error('ZIP truncado.');
  let content=bytes.slice(begin,begin+compressed);
  if(method===8){if(typeof DecompressionStream!=='function')throw Error('Este navegador no abre ZIP. Descomprime y selecciona los PNG.');const stream=new Blob([content]).stream().pipeThrough(new DecompressionStream('deflate-raw')),reader=stream.getReader(),chunks=[];let length=0;try{for(;;){const r=await reader.read();if(r.done)break;length+=r.value.length;if(length>size||length>MAX_FILE)throw Error('ZIP excede el tamaño declarado.');chunks.push(r.value);}}finally{await reader.cancel().catch(()=>{});}content=new Uint8Array(length);let pos=0;for(const c of chunks){content.set(c,pos);pos+=c.length;}}
  if(content.length!==size||crc32(content)!==crc)throw Error('ZIP dañado: '+code);
  const ext=name.toLowerCase().endsWith('.png')?'png':'webp';entries.push(new File([content],code+'.'+ext,{type:ext==='png'?'image/png':'image/webp'}));seen.add(code);
 }
 if(off!==e||!entries.length)throw Error('No se encontraron imágenes con código.');return entries;
}
