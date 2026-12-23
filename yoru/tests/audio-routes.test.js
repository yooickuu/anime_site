import {test} from 'node:test';
import assert from 'node:assert/strict';
import {audioRoutes} from '../src/audio-routes.js';
const sources=[1080,720,480].map(quality=>({quality,url:'https://cache-rfn.libria.fun/videos/media/ts/9545/1/'+quality+'/file.m3u8?countryIso=KZ'}));
test('AniLibria keeps the requested recording, quality and original URL as fallback',()=>{
 const routes=audioRoutes({audioId:'anilibria',sources},sources[1]);
 assert.equal(routes[0].url,'https://cache.libria.fun/videos/media/ts/9545/1/720/file.m3u8?countryIso=KZ');
 assert.equal(routes[1],sources[1]);
 assert.deepEqual(routes.map(s=>s.quality),[720,720,1080,1080,480,480]);
});
test('other voices and third party hosts are not rewritten',()=>{
 assert.equal(audioRoutes({audioId:'kodik-610',sources},sources[1]),sources);
 const item={url:'https://cache-rfn.libria.fun.example.org/videos/media/ts/1.m3u8'};
 assert.deepEqual(audioRoutes({audioId:'anilibria',sources:[item]},item),[item]);
});
