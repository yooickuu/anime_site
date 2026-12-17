export function webkitPiP(video){
 try{return typeof video.webkitSetPresentationMode==='function'&&
   (typeof video.webkitSupportsPresentationMode!=='function'||video.webkitSupportsPresentationMode('picture-in-picture'));}
 catch{return false;}
}
export function supportsPiP(video,doc=document){
 return webkitPiP(video)||!!(doc.pictureInPictureEnabled&&video.requestPictureInPicture);
}
const preferStandard=new WeakSet();
export async function togglePiP(video,doc=document){
 if(doc.pictureInPictureElement===video)return doc.exitPictureInPicture();
 if(video.webkitPresentationMode==='picture-in-picture')return video.webkitSetPresentationMode('inline');
 video.removeAttribute?.('disablepictureinpicture');
 if('disablePictureInPicture' in video)video.disablePictureInPicture=false;
 const standard=doc.pictureInPictureEnabled&&video.requestPictureInPicture;
 const apple=webkitPiP(video);
 // Make the request directly inside the gesture. A delayed retry can lose activation on iOS.
 if(standard&&(!apple||preferStandard.has(video)||globalThis.navigator?.maxTouchPoints>0)){
   try{return await video.requestPictureInPicture();}
   catch(error){if(!apple)throw error;}
 }
 if(apple){
   if(standard)preferStandard.add(video);
   try{return video.webkitSetPresentationMode('picture-in-picture');}
   catch(error){if(!standard)throw error;}
 }
 if(standard)return video.requestPictureInPicture();
 throw Error('PiP unavailable');
}
