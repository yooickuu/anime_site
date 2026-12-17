import {icon} from './icons.js';
import {controlsHTML} from './player-controls.js';
export const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function watchView({a,t,title,cover,speed=1,related=[],lang='ru'}){
 const esc=escapeHTML;
 return `<section id="watch-page" class="watch-page"><div class="watch-breadcrumb"><button class="text-button" data-watch-back>${icon('previous')} ${({ru:'Назад',en:'Back',ja:'戻る'})[lang]}</button><span>${esc(title(a))}</span></div><div class="watch-layout"><div class="watch-main"><div class="watch-heading"><div><p class="watch-eyebrow">${a.year||''} · <span id="watch-episode-label"></span></p><h1 id="player-title">${esc(title(a))}</h1></div><button class="button soft" data-action="watch-together">${({ru:"Смотреть вместе",en:"Watch together",ja:"一緒に見る"})[lang]}</button><button class="icon-button" data-details="${esc(a.id)}" aria-label="${t('details')}" title="${t('details')}">${icon('bookmark')}</button></div><div class="video-shell" tabindex="0" aria-label="${t('videoControls')}"><div class="video-wrap"><video id="video" crossorigin="anonymous" playsinline preload="metadata"></video><button type="button" id="skip-segment" class="skip-segment" hidden></button><div id="source-empty" hidden><h3>${t('videoError')}</h3><button class="button primary" data-action="retry-video">${t('retry')}</button></div></div>${controlsHTML(t,{speed})}</div><div class="season-tabs" role="tablist" aria-label="${t('season')}"><button type="button" role="tab" data-season-group="main">${t('mainSeasons')}</button><button type="button" role="tab" data-season-group="extras">${t('specialMaterials')}</button></div><div class="player-pickers"><label id="season-control"><span>${t('season')}</span><select id="season-picker" aria-label="${t('season')}"></select></label><label id="episode-control"><span>${t('episode')}</span><select id="episode-picker" aria-label="${t('episode')}"></select></label></div><div class="episode-nav"><button class="button soft" id="previous-episode" data-action="previous">${icon('previous')} ${t('previousEpisode')}</button><button class="button primary" id="next-episode" data-action="next">${t('next')} ${icon('next')}</button></div><div id="watch-together"></div><p id="source-status" class="notice" aria-live="polite"></p><section id="episode-comments" aria-live="polite"></section><button class="sync-state" id="sync-state" data-action="retry-sync"></button></div><aside class="watch-sidebar"><h2>${({ru:'Похожее',en:'Similar anime',ja:'似ている作品'})[lang]}</h2><div class="similar-rows">${similarHTML(related,title,cover)}</div></aside></div></section>`;
}

export function similarHTML(related,title,cover){
 const esc=escapeHTML;
 return related.map((item,index)=>`<button class="watch-recommendation" data-details="${esc(item.id)}"><img data-poster="${esc(item.id)}" src="${esc(cover(item))}" alt="" decoding="async" loading="${index<4?'eager':'lazy'}" referrerpolicy="no-referrer"><span><strong>${esc(title(item))}</strong><small>${item.year||''}</small></span>${icon('arrow')}</button>`).join('');
}

// A slow poster host should not stall the whole rail. One batched lookup per title.
const alternateCovers=new Map();
export function recoverPosters(sidebar,items){
 const images=[...sidebar.querySelectorAll('img[data-poster]')];
 const rows=images.map((img,i)=>({img,id:Number(items[i]?.ids?.mal||items[i]?.malId)}))
   .filter(({id})=>Number.isSafeInteger(id)&&id>0);
 const missing=({img})=>img.isConnected&&!img.naturalWidth;
 function apply({img,id}){
   const src=alternateCovers.get(id);
   if(!src||!missing({img})||img.src===src)return;
   const original=img.src;
   img.dataset.retried='true';
   img.dataset.retryOnce='true';
   img.addEventListener('error',()=>{if(img.src===src)img.src=original;},{once:true});
   img.src=src;
 }
 rows.forEach(apply);
 setTimeout(async()=>{
   const pending=rows.filter(row=>missing(row)&&!alternateCovers.has(row.id));
   if(!pending.length)return;
   try{
     const response=await fetch('https://graphql.anilist.co',{
       method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(4500),
       body:JSON.stringify({query:'query($ids:[Int]){Page{media(type:ANIME,idMal_in:$ids){idMal coverImage{large}}}}',variables:{ids:pending.map(r=>r.id)}})
     });
     if(!response.ok)return;
     for(const {idMal,coverImage} of (await response.json()).data?.Page?.media||[]){
       if(!/^https:\/\/s\d+\.anilist\.co\//.test(coverImage?.large))continue;
       alternateCovers.set(idMal,coverImage.large);
       if(alternateCovers.size>100)alternateCovers.delete(alternateCovers.keys().next().value);
     }
     pending.forEach(apply);
   }catch{/* Keep the original poster request alive. */}
 },950);
}
