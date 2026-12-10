import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const cover=new URL('../public/brand/social-cover-v1.png',import.meta.url);
test('social card is a 1200 x 630 PNG distinct from the PWA icon',()=>{
 const b=readFileSync(cover);assert.equal(b.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(b.readUInt32BE(16),1200);assert.equal(b.readUInt32BE(20),630);
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/property="og:image" content="https:\/\/yambalcontigo\.vercel\.app\/brand\/social-cover-v1\.png"/);
 assert.match(html,/property="og:image:width" content="1200"/);assert.match(html,/property="og:image:height" content="630"/);
 assert.match(html,/rel="apple-touch-icon"[^>]*app-icons\/icon-180\.png/);
});
test('all metadata handlers retain product photographs and use separate social fallback',()=>{
 for(const path of ['api/seo-page.js','api/product-share.js','src/App.vue']){
 const s=readFileSync(new URL('../'+path,import.meta.url),'utf8');assert.match(s,/social-cover-v1\.png/);assert.doesNotMatch(s,/og:image[^\n]*app-icons\/icon-512\.png/);
 }
});
