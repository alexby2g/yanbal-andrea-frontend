import test from 'node:test';import assert from 'node:assert/strict';import {giftProducts,giftAdd,giftMerge,giftMessage} from '../src/gift-utils.js';
const posts=[{id:'1',kind:'product',title:'Perfume'},{id:'2',kind:'promotion',title:'Crema'},{id:'3',kind:'news',title:'Recuerdo'},{id:'4',kind:'product',published:false,title:'Borrador'}];
test('exclude unavailable and duplicate products',()=>assert.deepEqual(giftProducts(posts,['1','1','3','4','2','99']).map(p=>p.id),['1','2']));
test('add unique product',()=>assert.deepEqual(giftAdd(['1'],posts[1],posts).ids,['1','2']));
test('reject duplicate',()=>assert.deepEqual(giftAdd(['1'],posts[0],posts).ids,['1']));
test('reject incomplete collection',()=>assert.deepEqual(giftMerge(['1'],{product_ids:['2','4']},posts).ids,['1']));
test('merge complete collection',()=>assert.deepEqual(giftMerge(['1'],{product_ids:['1','2']},posts).ids,['1','2']));
test('message contains dedication and no displayed price',()=>{const m=giftMessage([posts[0]],{dedication:'Feliz Navidad',shareLink:()=>'/producto/1'});assert.match(m,/Feliz Navidad/);assert.match(m,/producto\/1/);assert.match(m,/confirmar disponibilidad/);});
