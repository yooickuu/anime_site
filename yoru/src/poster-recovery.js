import {nextPoster} from './poster-delivery.js';
export function installOriginalPosters(){
  const pending=new Set(),retried=new WeakSet();
  const mobile=window.matchMedia('(max-width:700px)').matches;
  const limit=mobile?2:4;
  let active=0,scheduled=false;
  // A scroll can overtake the background queue. Prioritize the next viewport.
  const deadlines=new WeakMap();
  function clearDeadline(img){
    clearTimeout(deadlines.get(img));
    deadlines.delete(img);
  }
  const nearby=!navigator.connection?.saveData&&typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    for(const {target:img,isIntersecting} of entries){
      clearDeadline(img);
      if(!isIntersecting||!img.isConnected||img.complete)continue;
      pending.delete(img);
      const box=img.getBoundingClientRect();
      img.fetchPriority=box.top<innerHeight&&box.bottom>0&&box.left<innerWidth&&box.right>0?'high':'auto';
      img.loading='eager';
      const url=img.getAttribute('src')||'';
      if(!url.startsWith('https://images.weserv.nl/'))continue;
      const next=nextPoster(url);
      if(next)deadlines.set(img,setTimeout(()=>{
        if(img.isConnected&&!img.complete&&img.getAttribute('src')===url)img.src=next;
      },6000));
    }
    schedule();
  },{rootMargin:mobile?'450px 240px':'750px 400px'}):null;
  function stop(img){
    nearby?.unobserve(img);
    clearDeadline(img);
    pending.delete(img);
  }
  document.addEventListener('load',e=>{
    if(e.target?.matches?.('img[data-poster]'))stop(e.target);
  },true);
  function schedule(){
    if(scheduled||!pending.size||active>=limit||document.hidden)return;
    scheduled=true;
    setTimeout(drain,50);
  }
  function drain(){
    scheduled=false;
    if(document.hidden)return;
    for(const img of pending){
      if(active>=limit)break;
      pending.delete(img);
      if(!img.isConnected||img.naturalWidth||img.complete)continue;
      active++;
      const finish=()=>{
        clearTimeout(timer);
        img.removeEventListener('load',finish);
        img.removeEventListener('error',finish);
        active--;schedule();
      };
      const timer=setTimeout(finish,8000);
      img.addEventListener('load',finish);
      img.addEventListener('error',finish);
      img.fetchPriority='low';
      img.loading='eager';
    }
  }
  document.addEventListener('error',e=>{
    const img=e.target;
    if(img?.tagName!=='IMG')return;
    clearDeadline(img);
    const next=nextPoster(img.getAttribute('src')||'');
    if(next){img.src=next;return;}
    if(!img.matches('img[data-poster]')||retried.has(img))return;
    const url=img.getAttribute('src');
    if(!url)return;
    retried.add(img);
    setTimeout(()=>{
      if(!img.isConnected||img.getAttribute('src')!==url)return;
      img.referrerPolicy='no-referrer';
      img.src=url;
    },700);
  },true);
  const saveData=navigator.connection?.saveData;
  document.addEventListener('visibilitychange',schedule);
  function scan(node,removed=false){
    if(node.nodeType!==1)return;
    const selector='img[data-poster]';
    const images=node.matches(selector)?[node]:node.querySelectorAll(selector);
    for(const img of images){
      if(removed||!img.isConnected){stop(img);continue;}
      if(img.complete)continue;
      nearby?.observe(img);
      if(!saveData&&img.loading==='lazy')pending.add(img);
    }
  }
  new MutationObserver(records=>{
    for(const r of records){
      r.removedNodes.forEach(node=>scan(node,true));
      r.addedNodes.forEach(node=>scan(node));
    }
    schedule();
  }).observe(document.body,{childList:true,subtree:true});
  scan(document.body);schedule();
}
