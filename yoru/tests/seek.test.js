import test from 'node:test';
import assert from 'node:assert/strict';
import {seekTo} from '../src/seek.js';
function video(){
 const v=new EventTarget();
 return Object.assign(v,{currentSrc:'a',currentTime:10,seekable:{length:1,start:()=>0,end:()=>15}});
}
test('retry a clamped seek once when the requested time is available',()=>{
 const v=video();seekTo(v,300);v.currentTime=10;
 v.dispatchEvent(new Event('seeked'));assert.equal(v.currentTime,10);
 v.seekable.end=()=>1000;
 v.dispatchEvent(new Event('progress'));assert.equal(v.currentTime,300);
 v.currentTime=10;v.dispatchEvent(new Event('progress'));assert.equal(v.currentTime,10);
});
test('new episode and newer user seeks cancel stalled seeks',()=>{
 const v=video();seekTo(v,300);v.currentTime=10;
 seekTo(v,150);v.currentTime=10;v.seekable.end=()=>1000;
 v.dispatchEvent(new Event('canplay'));assert.equal(v.currentTime,150);
 seekTo(v,500);v.currentSrc='b';v.currentTime=0;
 v.dispatchEvent(new Event('progress'));assert.equal(v.currentTime,0);
});
