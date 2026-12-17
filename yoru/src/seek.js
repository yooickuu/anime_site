// Some media engines clamp a seek to the currently available range during startup.
// Retry once when the requested position becomes available, never across sources.
const pending=new WeakMap();
export function seekTo(video,target){
  pending.get(video)?.();
  const from=video.currentTime;
  if(!Number.isFinite(target)||Math.abs(from-target)<.001)return;
  video.currentTime=target;
  if(!video.seekable||Math.abs(from-target)<1)return;
  const source=video.currentSrc;
  const events=['seeked','progress','canplay','loadeddata','emptied','loadstart','error','ended'];
  function clear(){
    clearTimeout(timer);
    for(const type of events)video.removeEventListener(type,check);
    pending.delete(video);
  }
  function check({type}){
    if(source!==video.currentSrc||['emptied','loadstart','error','ended'].includes(type))return clear();
    if(video.seeking)return;
    const time=video.currentTime;
    if(Math.abs(time-target)<1||(Math.abs(time-from)>2&&time>2))return clear();
    const ranges=video.seekable;
    for(let i=0;i<ranges.length;i++){
      if(ranges.start(i)<=target&&ranges.end(i)>=target){
        clear();
        video.currentTime=target;
        return;
      }
    }
  }
  const timer=setTimeout(clear,4500);
  pending.set(video,clear);
  for(const type of events)video.addEventListener(type,check);
}
