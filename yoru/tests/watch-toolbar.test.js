import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {watchView} from '../src/watch-view.js';
import {attachControls} from '../src/player-controls.js';
import {enhanceSelects} from '../src/select-menu.js';
import {togglePiP} from '../src/player-pip.js';
import {descriptionFor} from '../src/catalog.js';
import {similarIndex} from '../scripts/lib/similar.mjs';

test('watch controls keep settings together and preserve the video in screen-fit mode',()=>{
 const dom=new JSDOM(watchView({a:{id:'mal-1'},title:()=>'',t:k=>k}));
 const d=dom.window.document,prior=globalThis.document;
 globalThis.document=d;
 try{
  const root=d.querySelector('.video-shell'),v=root.querySelector('video');
  const cleanup=attachControls(root,v,k=>k,assert.fail);
  enhanceSelects(root);
  const menu=root.querySelector('.play-options');
  assert.deepEqual([...menu.querySelectorAll('select')].map(el=>el.id),['speed','quality','audio-picker']);
  assert.equal(menu.querySelector('.site-select'),null);
  assert.deepEqual([...root.querySelectorAll('.video-controls button')].map(b=>b.dataset.video||b.dataset.action),['play','mute','cinema','pip','options','fullscreen']);
  assert.ok(d.querySelector('[data-watch-back]'));
  root.querySelector('[data-video=options]').click();assert.equal(menu.hidden,false);
  const speed=menu.querySelector('#speed');
  let changes=0;
  speed.addEventListener('change',()=>changes++);
  menu.querySelector('.option-list button').click();
  menu.querySelectorAll('.deeper button')[4].click();
  assert.equal(speed.value,'1.25');
  assert.equal(changes,1);
  assert.equal(menu.querySelector('small').textContent,'1.25×');
  const seek=root.querySelector('.video-seek');
  Object.defineProperty(v,'duration',{value:100});
  for(const event of ['pointerdown','input','input']){
    seek.value='42';
    seek.dispatchEvent(new dom.window.Event(event));
  }
  assert.equal(v.currentTime,0);
  seek.dispatchEvent(new dom.window.Event('change'));
  assert.equal(v.currentTime,42);
  seek.dispatchEvent(new dom.window.Event('pointerdown'));
  seek.value='78';
  seek.dispatchEvent(new dom.window.Event('input'));
  v.dispatchEvent(new dom.window.Event('timeupdate'));
  assert.equal(seek.value,'78');
  d.dispatchEvent(new dom.window.Event('pointerup'));
  assert.equal(v.currentTime,78);
  seek.value='22';
  seek.dispatchEvent(new dom.window.Event('input'));
  assert.equal(v.currentTime,22);
  d.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Escape'}));assert.ok(menu.hidden);
  root.querySelector('[data-video=fullscreen]').click();
  assert.equal(d.querySelector('.screen-fit video'),v);assert.ok(root.querySelector('#skip-segment'));
  cleanup();assert.equal(d.documentElement.classList.contains('watch-expanded'),false);
 }finally{globalThis.document=prior;dom.window.close();}
});
test('Safari can use its native presentation mode if standard PiP fails',async()=>{
 let mode;
 await togglePiP({requestPictureInPicture:async()=>{throw Error()},webkitSetPresentationMode:m=>mode=m},{pictureInPictureEnabled:true});
 assert.equal(mode,'picture-in-picture');
});
test('English synopsis omits source attribution at the end',()=>{
 assert.equal(descriptionFor({translations:{en:['Title','A story.\n\n(Source: Studio)']}},'en'),'A story.');
});
test('related recommendations rank plot details and avoid duplicate seasons',()=>{
 const rows=Array.from({length:25},(_,i)=>({id:'mal-'+i,title:'Title '+i,genres:['Action'],description:i<2?'Орбита космос':'Другая история'}));
 rows[2].title='Title 0: Movie';
 const list=similarIndex(rows)[0]['mal-0'];
 assert.equal(list.length,10);assert.equal(list[0],'mal-1');assert.ok(!list.includes('mal-2'));
});
