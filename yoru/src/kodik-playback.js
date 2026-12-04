// Only the server can issue signed proxy URLs for validated catalogue tracks.
// Resolver availability differs by region; never substitute the requested voice.
const regions=['ap-southeast-1','ap-northeast-1','us-east-1'];
export async function refreshKodikMedia(media,config,id,index,{fetcher=fetch}={}){
 const endpoint=new URL(config.supabaseUrl+'/functions/v1/anime-source');
 const body=JSON.stringify({action:'kodik-video',id,episode:index,audio:media.audioId,season:media.providerRef?.season,ordinal:media.providerRef?.ordinal});
 for(let attempt=0;attempt<regions.length;attempt++){
  endpoint.searchParams.set('forceFunctionRegion',regions[attempt]);
  let response;
  try{response=await fetcher(endpoint.href,{method:'POST',headers:{'Content-Type':'application/json',apikey:config.supabaseKey},body,signal:AbortSignal.timeout(60000)});}
  catch{if(attempt<regions.length-1)continue;throw Error('providerError');}
  if(!response.ok){
   const error=await response.json().catch(()=>({}));
   if(error.error==='audio_missing')throw Error('audioUnavailable');
   if([408,500,502,503,504].includes(response.status)&&attempt<regions.length-1)continue;
   throw Error('providerError');
  }
  let fresh;try{fresh=await response.json();}catch{if(attempt<regions.length-1)continue;throw Error('providerError');}
  if(fresh.audioId!==media.audioId||!fresh.sources?.length)throw Error('audioUnavailable');
  if(fresh.proxied!==true||fresh.sources.some(s=>{try{const u=new URL(s.url);return u.origin!==endpoint.origin||u.pathname!==endpoint.pathname||u.searchParams.get('stream')!=='1';}catch{return true;}}))throw Error('proxyUnavailable');
  return {...media,...fresh,stream:true};
 }
}
