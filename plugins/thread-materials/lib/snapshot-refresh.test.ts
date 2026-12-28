import test from "node:test";
import assert from "node:assert/strict";
import {snapshotRefresh} from "./snapshot-refresh.ts";

test("signals during a read replace a stale count once, timer ticks do not queue reads",async()=>{
 const counts:number[]=[];
 let calls=0,children=2;
 const load=snapshotRefresh(async current=>{
  calls++;
  const count=children;
  await Promise.resolve();
  if(current())counts.push(count);
 });
 const first=load();
 children=5;
 void load();
 children=6;
 void load();
 assert.equal(calls,1);
 await first;
 assert.deepEqual(counts,[6]);
 assert.equal(calls,2);
 const poll=load(false);
 void load(false);
 await poll;
 assert.equal(calls,3);
});
