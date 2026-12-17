import {nextPoster} from './poster-delivery.js';
export function installOriginalPosters(){
  const pending=new Set(),retried=new WeakSet();
  const limit=window.matchMedia('(max-width:700px)').matches?2:4;
  let active=0,scheduled=false;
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
  if(navigator.connection?.saveData)return;
  document.addEventListener('visibilitychange',schedule);
  function scan(node){
    if(node.nodeType!==1)return;
    if(node.matches('img[data-poster][loading=lazy]'))pending.add(node);
    else if(node.childElementCount)for(const img of node.querySelectorAll('img[data-poster][loading=lazy]'))pending.add(img);
  }
  new MutationObserver(records=>{
    for(const r of records)r.addedNodes.forEach(scan);
    if(pending.size)for(const img of pending)if(!img.isConnected)pending.delete(img);
    schedule();
  }).observe(document.body,{childList:true,subtree:true});
  scan(document.body);schedule();
}
