import test from 'node:test';import assert from 'node:assert/strict';import {contain,formats,imagePath,filename,wrapText} from '../src/marketing-utils.js';
test('portrait fits without cropping',()=>assert.deepEqual(contain(200,800,0,0,400,400),{x:150,y:0,width:100,height:400}));
test('landscape fits without cropping',()=>assert.deepEqual(contain(800,200,0,0,400,400),{x:0,y:150,width:400,height:100}));
test('invalid dimensions rejected',()=>assert.throws(()=>contain(0,1,0,0,100,100)));
test('exact social dimensions',()=>assert.deepEqual(Object.values(formats).map(f=>[f.width,f.height]),[[1080,1080],[1080,1920],[1200,628]]));
test('only expected media host accepted',()=>{const path='/catalog/12345678-1234-1234-1234-123456789abc.png';assert.equal(imagePath('https://pub-3c61abc49eb24af0ab8ba6773d33680f.r2.dev'+path,'https://site.test'),'/media-compartir'+path);assert.throws(()=>imagePath('https://other.test'+path,'https://site.test'));});
test('long words stay within width',()=>assert.deepEqual(wrapText('abcde fg',3,s=>s.length),['abc','de','fg']));
test('export filename normalized',()=>assert.equal(filename('Uña de Gato','story'),'yanbal-una-de-gato-story.png'));
