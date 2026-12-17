import {normalizeGenre,normalizeSearch} from '../../src/catalog-query.js';

// Use sparse postings so descriptions never need to be downloaded by the player.
export function similarIndex(cards){
 const index=new Map(),scores=new Float32Array(cards.length);
 const series=cards.map(a=>normalizeSearch(a.title).split(' ').slice(0,2).join(' '));
 const features=cards.map((a,i)=>{
  const terms=new Set((a.genres||[]).map(g=>'g:'+normalizeGenre(g)));
  for(const word of normalizeSearch(a.description||a.translations?.en?.[1]).split(' ')){
   if(word.length>=5)terms.add('p:'+word.replace(/(ами|ями|ого|его|ому|ыми|ая|ую|ый|ий|ые|ов|ам|ах|ом|ей|а|я|ы|и|у|е)$/u,''));
  }
  for(const term of terms){
   if(!index.has(term))index.set(term,[]);
   index.get(term).push(i);
  }
  return terms;
 });
 const out=Array.from({length:64},()=>({}));
 for(const [i,a] of cards.entries()){
  scores.fill(0);
  for(const term of features[i]){
   const hits=index.get(term),genre=term.startsWith('g:');
   if(hits.length<2||(!genre&&hits.length>cards.length*.12))continue;
   const weight=Math.log(1+cards.length/hits.length)*(genre?2:1);
   for(const j of hits)scores[j]+=weight;
  }
  const top=[];
  for(let j=0;j<cards.length;j++){
   if(i===j||a.relatedCatalogIds?.includes(cards[j].id))continue;
   if(!scores[j]&&features[i].size)continue;
   if(series[i]&&series[i]===series[j])continue;
   const rank=scores[j]?scores[j]/Math.sqrt(features[j].size+10)*(a.type===cards[j].type?1.1:1)
     :(a.type===cards[j].type?1:.2)/(1+Math.abs(a.year-cards[j].year||0));
   if(top.length===10&&rank<=top[9].rank)continue;
   const duplicate=top.findIndex(row=>row.series===series[j]);
   if(duplicate!==-1){
    if(top[duplicate].rank>=rank)continue;
    top.splice(duplicate,1);
   }
   let at=top.length;
   while(at&&top[at-1].rank<rank)at--;
   top.splice(at,0,{rank,id:cards[j].id,series:series[j]});
   if(top.length>10)top.pop();
  }
  out[Number(a.id.split('-')[1])%64][a.id]=top.map(x=>x.id);
 }
 return out;
}
