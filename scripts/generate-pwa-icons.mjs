import {mkdirSync,writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
// Self-contained raster generator: warm gradient and YA monogram, no external assets or dependencies.
const dir=new URL('../public/app-icons/',import.meta.url);mkdirSync(dir,{recursive:true});
const table=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function chunk(type,data){const tag=Buffer.from(type),n=Buffer.alloc(4),crc=Buffer.alloc(4);n.writeUInt32BE(data.length);let c=0xffffffff;for(const b of Buffer.concat([tag,data]))c=table[(c^b)&255]^(c>>>8);crc.writeUInt32BE((c^0xffffffff)>>>0);return Buffer.concat([n,tag,data,crc]);}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function dist(x,y,a,b,c,d){const dx=c-a,dy=d-b,t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy));return Math.hypot(x-a-t*dx,y-b-t*dy);}
const strokes=[[.31,.33,.415,.49,.037],[.52,.33,.415,.49,.037],[.415,.49,.415,.65,.037],[.49,.65,.595,.35,.032],[.595,.35,.70,.65,.032],[.54,.535,.65,.535,.025]];
function pixel(x,y,size){const t=clamp((x+y)/2),a=[177,79,56],b=[101,42,41];let rgb=a.map((v,i)=>v*(1-t)+b[i]*t);const shine=clamp(1-Math.hypot(x-.2,y-.15)/.7)*.12;rgb=rgb.map(v=>v+(255-v)*shine);
 const ring=clamp((.007-Math.abs(Math.hypot(x-.5,y-.5)-.365))*size+.5)*.64;
 const line=strokes.reduce((m,[a,b,c,d,r])=>Math.max(m,clamp((r-dist(x,y,a,b,c,d))*size+.5)),0);
 const gold=[237,204,155],ivory=[255,246,229];rgb=rgb.map((v,i)=>v*(1-ring)+gold[i]*ring);rgb=rgb.map((v,i)=>Math.round(v*(1-line)+ivory[i]*line));return rgb;}
function png(size){const stride=size*3+1,raw=Buffer.alloc(stride*size);for(let y=0;y<size;y++){for(let x=0;x<size;x++){const rgb=pixel((x+.5)/size,(y+.5)/size,size);const pos=y*stride+1+x*3;raw[pos]=rgb[0];raw[pos+1]=rgb[1];raw[pos+2]=rgb[2];}}const head=Buffer.alloc(13);head.writeUInt32BE(size,0);head.writeUInt32BE(size,4);head[8]=8;head[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);}
for(const size of [180,192,512])writeFileSync(new URL('icon-'+size+'.png',dir),png(size));writeFileSync(new URL('icon-512-maskable.png',dir),png(512));console.log('PWA icons generated (180, 192, 512 and maskable).');
