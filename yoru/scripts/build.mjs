import {similarIndex} from './lib/similar.mjs';
import {reconcile,identityMatcher} from '../src/announcements/model.js';
import {repairDisplayMetadata} from './lib/catalog-display.mjs';
import {prepareChunks} from './lib/catalog-chunks.mjs';
import {readCatalogueText,archiveCatalogue} from './lib/catalog-storage.mjs';
import {auditPlayerCatalogue} from './lib/player-audit.mjs';
import {build} from 'esbuild';
import {copyFile,readFile,writeFile,mkdir,readdir,cp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createApprovedCatalogue} from '../src/approved-catalog.js';
let rawPublication=await readCatalogueText();
const publication=JSON.parse(rawPublication);
const displayRepair=repairDisplayMetadata(publication);
if(displayRepair.counts||displayRepair.types)rawPublication=JSON.stringify(publication);
const playerAudit=auditPlayerCatalogue(publication);
if(playerAudit.errors.length)throw Error('Player catalogue validation failed: '+JSON.stringify(playerAudit.errors.slice(0,10)));
await archiveCatalogue(rawPublication);
const runtime=createApprovedCatalogue(publication);
const revision=createHash('sha256').update(rawPublication).digest('hex').slice(0,12);
// Generate browser-only views without changing the canonical catalogue or media schema.
const chunks=prepareChunks(runtime.items,JSON.parse(await readFile('src/catalog-metadata.json','utf8')),revision);
await writeFile('src/catalog-bootstrap.json',JSON.stringify(chunks.bootstrap));
const similar=similarIndex(chunks.cards);
for(const base of ['dist/data/catalog','../data/catalog']){
 await mkdir(base+'/similar',{recursive:true});
 for(const [i,rows] of similar.entries())await writeFile(base+'/similar/'+i+'.json',JSON.stringify(rows));
 await mkdir(base+'/cards',{recursive:true});await mkdir(base+'/browse',{recursive:true});
 if(Buffer.byteLength(JSON.stringify(chunks.search))>8*1024*1024)throw Error('Search index exceeds mobile budget');
 await writeFile(base+'/search.json',JSON.stringify(chunks.search));
 await writeFile(base+'/identities.json',JSON.stringify(chunks.identities));
 await writeFile(base+'/recent.json',JSON.stringify(chunks.recent));
 for(const item of chunks.cards)await writeFile(`${base}/cards/${item.id}.json`,JSON.stringify(item));
 for(const [sort,items] of Object.entries(chunks.orders))for(let i=0;i<items.length;i+=120)await writeFile(`${base}/browse/${sort}-${i/120}.json`,JSON.stringify(items.slice(i,i+120)));
}
// Episode source URLs load only when a title is opened, not on every homepage visit.
await writeFile('src/runtime-catalog.json',JSON.stringify({revision,items:runtime.items.map(({releasedEpisodes,kodikRevisions,kodikIds,...item})=>item)}));
await mkdir('dist/data/media',{recursive:true});await mkdir('../data/media',{recursive:true});
for(const item of publication.items){
 if(!/^(mal|shikimori|lib)-\d+$/.test(item.id))throw Error('Invalid media title ID');
 await writeFile(`dist/data/media/${item.id}.json`,JSON.stringify({policyVersion:3,items:[item]}));
 await copyFile(`dist/data/media/${item.id}.json`,`../data/media/${item.id}.json`);
}
// Pages deploys dist, so root-level domain verification must be included there.
for (const file of ['CNAME', 'kodik.txt', ...(await readdir('..')).filter(name=>/^google[a-z0-9]+\.html$/.test(name))]) {
  try { await copyFile(`../${file}`, `dist/${file}`); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
}
await copyFile('supabase/setup.sql', 'dist/setup.sql');
await copyFile('supabase/nickname-login.sql','dist/nickname-login.sql');
await copyFile('supabase/functions/login-nickname/index.ts','dist/login-nickname.ts');
await copyFile('supabase/unique-nicknames.sql','dist/unique-nicknames.sql');
await copyFile('supabase/account-deletion.sql', 'dist/account-deletion.sql');
await copyFile('supabase/functions/delete-account/index.ts', 'dist/delete-account.ts');
// Metadata-only announcements stay outside the video catalogue and startup bundle.
let announcementFeed={version:1,items:[],aliases:{}};
try{announcementFeed=JSON.parse(await readFile('src/announcements.json','utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
announcementFeed.aliases??={};
const releasedMatch=identityMatcher(chunks.cards);
for(const a of announcementFeed.items){const published=releasedMatch(a);if(published)announcementFeed.aliases[a.id]=published.id;}
announcementFeed.items=reconcile(announcementFeed.items,chunks.cards);
const announcementJSON=JSON.stringify(announcementFeed),announcementRevision=createHash('sha256').update(announcementJSON).digest('hex').slice(0,12);
for(const base of ['dist/data','../data']){await mkdir(base,{recursive:true});await writeFile(base+'/announcements.json',announcementJSON);}
await copyFile('../assets/announcement-poster.svg','dist/assets/announcement-poster.svg');
await build({entryPoints:['src/announcements/client.js'],bundle:true,outfile:'dist/providers/announcements.js',format:'esm',target:['es2022'],minify:true,define:{__ANNOUNCEMENT_REVISION__:JSON.stringify(announcementRevision)}});
await copyFile('dist/providers/announcements.js','../providers/announcements.js');
const announcementHash=createHash('sha256').update(await readFile('dist/providers/announcements.js')).digest('hex').slice(0,12);
// Optional English transport and watch markup do not enter the startup bundle.
const lazyAssets={};
for(const name of ['consumet-provider','watch-view','detail-image-quality']){
 await build({entryPoints:[`src/${name}.js`],bundle:true,outfile:`dist/providers/${name}.js`,format:'esm',target:['es2022'],minify:true});
 const hash=createHash('sha256').update(await readFile(`dist/providers/${name}.js`)).digest('hex').slice(0,12);
 lazyAssets[name]=`providers/${name}.js?v=${hash}`;
 await mkdir('../providers',{recursive:true});await copyFile(`dist/providers/${name}.js`,`../providers/${name}.js`);
}
await build({entryPoints:['src/together/entry.js'],bundle:true,outdir:'dist/together',format:'esm',target:['es2022'],minify:true});
const togetherHash=createHash('sha256').update(await readFile('dist/together/entry.js')).update(await readFile('dist/together/entry.css')).digest('hex').slice(0,12);
await cp('dist/together','../together',{recursive:true});
await build({entryPoints:['src/activity/entry.js'],bundle:true,outdir:'dist/activity',format:'esm',target:['es2022'],minify:true});
const activityHash=createHash('sha256').update(await readFile('dist/activity/entry.js')).update(await readFile('dist/activity/entry.css')).digest('hex').slice(0,12);
await cp('dist/activity','../activity',{recursive:true});
await build({entryPoints:['src/social/entry.js'],bundle:true,splitting:true,outdir:'dist/social',format:'esm',target:['es2022'],minify:true});
const socialHash=createHash('sha256').update(await readFile('dist/social/entry.js')).update(await readFile('dist/social/entry.css')).digest('hex').slice(0,12);
await cp('dist/social','../social',{recursive:true});
for(const file of ['social-01.sql','social-02.sql','social-03.sql','social-04.sql','social-05.sql','social-06.sql','social-07.sql','social-08.sql','social-09.sql','social-10.sql','social-11.sql','social-12.sql','social-13.sql']){await copyFile('supabase/'+file,'dist/'+file);await copyFile('supabase/'+file,'../'+file);}
const browserBuild=await build({define:{__ANNOUNCEMENTS_ASSET__:JSON.stringify('providers/announcements.js?v='+announcementHash),__TOGETHER_ASSET__:JSON.stringify('together/entry.js?v='+togetherHash),__ACTIVITY_ASSET__:JSON.stringify('activity/entry.js?v='+activityHash),__DETAIL_ART_ASSET__:JSON.stringify(lazyAssets['detail-image-quality']),__SOCIAL_ASSET__:JSON.stringify('social/entry.js?v='+socialHash),__CONSUMET_ASSET__:JSON.stringify(lazyAssets['consumet-provider']),__WATCH_VIEW_ASSET__:JSON.stringify(lazyAssets['watch-view'])},metafile:true,entryPoints:['src/app.js'],bundle:true,outfile:'dist/app.js',charset:'utf8',format:'iife',target:['es2022'],minify:true,legalComments:'eof'});
if(Object.keys(browserBuild.metafile.inputs).some(p=>p.includes('/announcements/')))throw Error('Announcements must stay lazy');
if(Object.keys(browserBuild.metafile.inputs).some(p=>p.includes('/social/')||p.includes('/activity/')||p.includes('/together/')||p.includes('pglite')))throw Error('Social code must stay lazy');
if(Object.keys(browserBuild.metafile.inputs).some(p=>p.endsWith('detail-image-quality.js')))throw Error('Detail image upgrades must stay on demand');
if(Object.keys(browserBuild.metafile.inputs).some(p=>p.endsWith('consumet-provider.js')))throw Error('Consumet must stay on demand');
if(Object.keys(browserBuild.metafile.inputs).some(p=>/(?:runtime-catalog|published-catalog|catalog-metadata)\.json$/.test(p)))throw Error('Heavy catalogue was bundled into the browser');
if((await readFile('dist/app.js')).length>3*1024*1024)throw Error('Browser bundle exceeds memory safety budget');
console.log('yooickuu built → dist/');

await build({entryPoints:['supabase/functions/anime-source/index.ts'],bundle:true,outfile:'dist/anime-source.ts',format:'esm',platform:'neutral',target:['es2022']});

// The deployed bundle embeds this manifest. Report rejected records instead of silently hiding them.
const visible=playerAudit.checked;
console.log(`Catalogue: ${visible}/${publication.items.length} visible (${publication.items.length-visible} rejected)`);
await copyFile('src/published-catalog.json','dist/published-catalog.json');
const hash=createHash('sha256').update(await readFile('dist/app.js')).digest('hex').slice(0,12);
let html=(await readFile('dist/index.html','utf8')).replace(/app\.js(?:\?v=[^"']*)?/g,`app.js?v=${hash}`);
for(const file of ['style.css','redesign.css','scenes.css','liquid.css','glass-polish.css']){const version=createHash('sha256').update(await readFile('dist/'+file)).digest('hex').slice(0,12);html=html.replace(new RegExp(file.replace('.', '\\.')+'(?:\\?v=[^\"\']*)?','g'),file+'?v='+version);}
await writeFile('dist/index.html',html);
await writeFile('dist/catalog-build.json',JSON.stringify({total:publication.items.length,visible,bundle:hash,updatedAt:publication.updatedAt},null,2));
// Keep branch-based Pages fresh too; Actions deploys dist directly.
for(const file of ['app.js','index.html','published-catalog.json','catalog-build.json','anime-source.ts','delete-account.ts','setup.html'])await copyFile(`dist/${file}`,`../${file}`);

// Per-title references let the backend refresh the exact selected track without accepting arbitrary URLs.
await mkdir('dist/data/kodik',{recursive:true});await mkdir('../data/kodik',{recursive:true});
for(const item of publication.items){
 if(!item.episodes.some(e=>e.audio.some(t=>t.providerRef?.provider==='kodik')))continue;
 const data={id:item.id,episodes:[...item.episodes].sort((a,b)=>a.number-b.number).map(e=>({tracks:e.audio.filter(t=>t.providerRef?.provider==='kodik').map(t=>({audioId:t.id,...t.providerRef}))}))};
 const name=item.id;if(!/^(mal|shikimori|lib)-\d+$/.test(name))throw Error('Invalid Kodik title ID');
 await writeFile(`dist/data/kodik/${name}.json`,JSON.stringify(data));await copyFile(`dist/data/kodik/${name}.json`,`../data/kodik/${name}.json`);
}
for(const file of ['style.css','redesign.css','scenes.css','liquid.css','glass-polish.css'])await copyFile(`dist/${file}`,`../${file}`);
