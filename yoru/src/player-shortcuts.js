export function playerShortcut(event){
 if(event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return null;
 if(event.repeat&&!['ArrowUp','ArrowDown'].includes(event.key))return null;
 if(event.target?.isContentEditable||event.target?.closest?.('input,textarea,select,[role="combobox"],dialog[open],[role="dialog"]'))return null;
 const physical={KeyF:'fullscreen',KeyM:'mute',KeyT:'cinema'}[event.code];
 if(physical)return physical;
 const key=event.key.toLowerCase();
 if(event.target?.closest?.('button,a')&&[' ','arrowleft','arrowright'].includes(key))return null;
 return {f:'fullscreen',m:'mute',t:'cinema',' ':'play',arrowleft:'back',arrowright:'forward',arrowup:'volumeUp',arrowdown:'volumeDown'}[key]||null;
}
export function changePlayerVolume(video,direction){
 const next=Math.max(0,Math.min(1,Math.round(((video.muted?0:video.volume)+direction*0.05)*100)/100));
 video.volume=next;video.muted=next===0;
}
