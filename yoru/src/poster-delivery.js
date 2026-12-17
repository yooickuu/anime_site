import files from './poster-files.json' with {type:'json'};

const cached=new Map(Object.entries(files).map(([file,url])=>[url,file]));
const original=/^https:\/\/shikimori\.io\/uploads\/poster\/animes\/\d+\/[a-f0-9]+\.\w+$/;
const primary='https://images.weserv.nl/?url=';
const secondary='https://wsrv.nl/?url=';
const params='&w=600&q=93&output=webp';

// Always address the same artwork, including its revision hash.
export function posterURL(url){
  return cached.get(url) || (original.test(url)?primary+url.slice(8)+params:url);
}
export function nextPoster(url){
  if(Object.hasOwn(files,url))return primary+files[url].slice(8)+params;
  for(const host of [primary,secondary]){
    if(!url.startsWith(host)||!url.endsWith(params))continue;
    const source='https://'+url.slice(host.length,-params.length);
    if(original.test(source))return host===primary?secondary+source.slice(8)+params:source;
  }
  return '';
}
