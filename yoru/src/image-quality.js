import {posterURL} from './poster-delivery.js';
const local={32281:'yourname',47917:'bocchi',20583:'haikyu',40748:'jujutsu',38000:'demon'};
export function localPoster(a){return local[a?.malId]?`assets/${local[a.malId]}.jpg`:'';}
export function preferredPoster(a){return posterURL(a?.image||localPoster(a)||'');}
export function sharperImage(current,candidate){
 if(!candidate?.width||!candidate?.height)return current;
 if(!current?.width||!current?.height)return candidate;
 // Compare usable detail after a consistent 2:3 crop, rather than file size.
 const detail=x=>Math.min(x.width,x.height*2/3);
 return detail(candidate)>detail(current)*1.04?candidate:current;
}
