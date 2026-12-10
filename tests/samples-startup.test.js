import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/App.vue',import.meta.url),'utf8');
test('sample watchers are installed only after their dependencies exist',()=>{
 const watcher=source.indexOf('watch([route,admin,pwaOnline],');
 const computedWatcher=source.indexOf('watch(samplesReady,');
 assert.ok(watcher>=0&&computedWatcher>=0);
 for(const declaration of ['const route=','const admin=','const publicLoaded=','const sampleSummary=','const samplesReady=','const inquiryOpen=']){
  const at=source.indexOf(declaration);
  assert.ok(at>=0&&at<watcher&&at<computedWatcher,declaration+' must precede sample watchers');
 }
 assert.ok(source.indexOf('watch([admin,route,pwaOnline,assistant],')>computedWatcher);
});
