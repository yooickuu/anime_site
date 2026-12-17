// Load the small ID map only when a visible poster stalls. Never replace a loaded image.
export function installPosterRecovery(){
  let index;
  const attempts=new WeakSet();
  async function recover(img){
    const id=img.dataset.poster;
    const pending=()=>img.isConnected&&!img.naturalWidth&&img.dataset.poster===id;
    if(!id||!pending()||attempts.has(img))return;
    attempts.add(img);
    try{
      index??=fetch('assets/poster-map-v1.json').then(r=>{
        if(!r.ok)throw Error('poster index');
        return r.json();
      }).catch(()=>{index=null;return null;});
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
      timers.set(img,setTimeout(()=>{visible.unobserve(img);void recover(img);},850));
    }
  },{rootMargin:'100px'});
  const scan=(node,add)=>{
    if(node.nodeType!==1)return;
    const track=img=>{
      if(add){if(!img.naturalWidth)visible.observe(img);}
      else{clearTimeout(timers.get(img));visible.unobserve(img);}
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
