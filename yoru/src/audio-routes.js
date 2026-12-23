// Only change the delivery host of a known AniLibria recording. Preserve the
// full episode path, rendition and query, including provider restrictions.
export function audioRoutes(media,selected){
  const sources=media?.sources||[];
  if(media?.audioId!=='anilibria'||!selected)return sources;
  const routes=[];
  for(const source of [selected,...sources.filter(s=>s!==selected)]){
    if(/^https:\/\/cache-rfn\.libria\.fun\/videos\/media\/ts\//.test(source.url)){
      routes.push({...source,url:source.url.replace('https://cache-rfn.libria.fun/','https://cache.libria.fun/')});
    }
    routes.push(source);
  }
  return routes;
}
