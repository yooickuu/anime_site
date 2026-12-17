// Keep the request in the original tap, including Safari's presentation-mode API.
export function webkitPiP(video){
 try{return typeof video.webkitSetPresentationMode==='function'&&
   (typeof video.webkitSupportsPresentationMode!=='function'||video.webkitSupportsPresentationMode('picture-in-picture'));}
 catch{return false;}
}
export function supportsPiP(video,doc=document){
 return webkitPiP(video)||!!(doc.pictureInPictureEnabled&&video.requestPictureInPicture);
}
export async function togglePiP(video,doc=document){
 if(doc.pictureInPictureElement===video)return doc.exitPictureInPicture();
 if(video.webkitPresentationMode==='picture-in-picture')return video.webkitSetPresentationMode('inline');
 // WebKit needs the original tap, before an asynchronous standard request can consume it.
 if(webkitPiP(video)){
  try{return video.webkitSetPresentationMode('picture-in-picture');}
  catch(error){if(!doc.pictureInPictureEnabled||!video.requestPictureInPicture)throw error;}
 }
 if(doc.pictureInPictureEnabled&&video.requestPictureInPicture){
  return video.requestPictureInPicture();
 }
 throw Error('PiP unavailable');
}
