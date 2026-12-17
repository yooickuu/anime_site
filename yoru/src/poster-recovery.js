// Warm the ID map while the main grid renders. Never replace a loaded image.
export function installPosterRecovery(){
  const loadIndex=()=>fetch('assets/poster-map-v1.json').then(r=>r.ok?r.json():null).catch(()=>null);
  const saveData=globalThis.navigator?.connection?.saveData;
  let index=saveData?null:loadIndex();
  const attempts=new WeakSet();
  async function recover(img){
    const id=img.dataset.poster;
    const pending=()=>img.isConnected&&!img.naturalWidth&&img.dataset.poster===id;
    if(!id||!pending()||attempts.has(img))return;
    attempts.add(img);
    try{
      index??=loadIndex();
      const path=(await index)?.posters?.[id];
      if(!pending()||!/^\d+\/\d+$/.test(path))return;
      const alt=new Image();
      alt.referrerPolicy='no-referrer';
      alt.onload=()=>{
        if(!pending()||!alt.naturalWidth)return;
        img.dataset.qualityChecked='true';
        img.referrerPolicy='no-referrer';
        img.src=alt.src;
      };
      alt.src='https://cdn.myanimelist.net/images/anime/'+path+'.jpg';
    }catch{/* The primary image continues loading independently. */}
  }
  document.addEventListener('error',e=>{
    if(e.target?.matches?.('img[data-poster]'))void recover(e.target);
  },true);
  if(!window.IntersectionObserver)return;
  const timers=new WeakMap();
  const visible=new IntersectionObserver(entries=>{
    for(const {target:img,isIntersecting} of entries){
      clearTimeout(timers.get(img));
      if(!isIntersecting)continue;
      timers.set(img,setTimeout(()=>{visible.unobserve(img);void recover(img);},saveData?850:160));
    }
  },{rootMargin:saveData?'100px':'480px 0px'});
  // Warm the rest of the rendered page without mounting any additional cards.
  const queue=new Set();
  const limit=window.matchMedia?.('(max-width:700px)').matches?2:4;
  let running=0,scheduled=false;
  function drain(){
    scheduled=false;
    if(document.hidden)return;
    for(const img of queue){
      if(running>=limit)break;
      queue.delete(img);
      if(!img.isConnected||img.naturalWidth)continue;
      running++;
      const finish=()=>{
        clearTimeout(timer);
        img.removeEventListener('load',finish);
        img.removeEventListener('error',finish);
        running--;
        schedule();
      };
      const timer=setTimeout(finish,5000);
      img.addEventListener('load',finish);
      img.addEventListener('error',finish);
      img.loading='eager';
      setTimeout(()=>void recover(img),450);
    }
  }
  function schedule(){
    if(scheduled||!queue.size||running>=limit)return;
    scheduled=true;
    setTimeout(drain,60);
  }
  document.addEventListener('visibilitychange',schedule);
  const scan=(node,add)=>{
    if(node.nodeType!==1)return;
    const track=img=>{
      if(add){
        if(img.naturalWidth)return;
        visible.observe(img);
        if(!saveData&&img.loading==='lazy'){queue.add(img);schedule();}
      }
      else{queue.delete(img);clearTimeout(timers.get(img));visible.unobserve(img);}
    };
    if(node.matches('img[data-poster]'))track(node);
    else if(node.childElementCount)node.querySelectorAll('img[data-poster]').forEach(track);
  };
  new MutationObserver(records=>{
    for(const r of records){
      r.removedNodes.forEach(n=>scan(n,false));
      r.addedNodes.forEach(n=>scan(n,true));
    }
  }).observe(document.body,{childList:true,subtree:true});
  scan(document.body,true);
}
