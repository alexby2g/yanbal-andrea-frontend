import test from 'node:test';
import assert from 'node:assert/strict';
import {createRefresh} from '../src/public-refresh.js';
test('overlapping refreshes share one request',async()=>{let calls=0,resolve;const r=createRefresh(()=>{calls++;return new Promise(done=>resolve=done);});const a=r.run(),b=r.run();assert.equal(a,b);await Promise.resolve();assert.equal(calls,1);resolve(true);await a;});
test('recent snapshot is reused, expiry and forced refresh fetch again',async()=>{let calls=0,t=0;const r=createRefresh(()=>{calls++;return true;},{ttl:30000,now:()=>t});await r.run(false);t=29999;await r.run(false);assert.equal(calls,1);t=30000;await r.run(false);assert.equal(calls,2);await r.run(true);assert.equal(calls,3);});
test('failure is not treated as a fresh snapshot',async()=>{let calls=0;const r=createRefresh(()=>++calls>1);assert.equal(await r.run(false),false);assert.equal(await r.run(false),true);assert.equal(calls,2);});
test('rejected request releases the in-flight lock',async()=>{let calls=0;const r=createRefresh(()=>{if(++calls===1)throw Error('offline');return true;});await assert.rejects(r.run());assert.equal(await r.run(false),true);});

test('failed forced refresh invalidates previously fresh result',async()=>{let calls=0;const r=createRefresh(()=>++calls!==2);assert.equal(await r.run(false),true);assert.equal(await r.run(true),false);assert.equal(await r.run(false),true);assert.equal(calls,3);});
test('fresh queues one new snapshot after an in-flight read',async()=>{let calls=0,finish;const r=createRefresh(()=>{calls++;return calls===1?new Promise(resolve=>finish=resolve):true;});const first=r.run();await Promise.resolve();const a=r.fresh(),b=r.fresh();assert.equal(a,b);finish(true);await first;await a;assert.equal(calls,2);});
