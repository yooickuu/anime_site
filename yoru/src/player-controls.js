import {supportsPiP,togglePiP} from './player-pip.js';
import {idleControls} from './idle-controls.js';
import {icon} from './icons.js';
import {timeLabel} from './state.js';
export function controlsHTML(t, {speed = 1} = {}) {
  return `<div class="video-controls" role="group" aria-label="${t('videoControls')}"><input class="video-seek" type="range" min="0" max="100" value="0" step="0.1" aria-label="${t('seek')}" disabled><button class="icon-button" data-video="play" aria-label="${t('play')}" title="${t('play')}">${icon('play')}</button><span class="video-time" data-video-time>0:00 / 0:00</span><span class="video-sound"><button class="icon-button" data-video="mute" aria-label="${t('mute')}" title="${t('mute')}">${icon('volume')}</button><span class="video-volume-reveal"><input class="video-volume" type="range" min="0" max="1" value="1" step="0.05" aria-label="${t('volume')}"></span></span><button class="icon-button" data-action="cinema" aria-label="${t('cinema')}" title="${t('cinema')}" aria-pressed="false">${icon('screen')}</button><button class="icon-button" data-video="pip" aria-label="${t('pip')}" title="${t('pip')}">${icon('pip')}</button><button class="icon-button" data-video="options" aria-expanded="false" aria-controls="play-options" aria-label="${t('playerSettings')}" title="${t('playerSettings')}">${icon('settings')}</button><button class="icon-button" data-video="fullscreen" aria-label="${t('fullscreen')}" title="${t('fullscreen')}">${icon('fullscreen')}</button></div><div class="play-options" id="play-options" hidden><label>${t("speed")}<select id="speed" aria-label="${t('speed')}">${[0.5,0.75,1,1.25,1.5,1.75,2].map(v=>`<option value="${v}" ${Number(speed)===v?'selected':''}>${v}×</option>`).join('')}</select></label><label id="quality-control" hidden>${t("quality")}<select id="quality" aria-label="${t('quality')}"></select></label><label id="audio-control"><span>${t('audio')}</span><select id="audio-picker" aria-label="${t('audio')}"></select></label></div><span class="video-loading" role="status" hidden>${t('loading')}</span>`;
}
export function attachControls(root, video, t, onError, {sound, onSoundChange = () => {}} = {}) {
  if(sound){video.volume=sound.volume;video.muted=sound.muted;}
  let soundTimer;
  const saveSound=()=>{clearTimeout(soundTimer);soundTimer=null;onSoundChange();};
  const soundChanged=()=>{clearTimeout(soundTimer);soundTimer=setTimeout(saveSound,250);};
  video.addEventListener('volumechange',soundChanged);
  const play=root.querySelector('[data-video="play"]'),mute=root.querySelector('[data-video="mute"]');
  const seek=root.querySelector('.video-seek'),volume=root.querySelector('.video-volume'),time=root.querySelector('[data-video-time]');
  const pip=root.querySelector('[data-video="pip"]'),full=root.querySelector('[data-video="fullscreen"]');
  const options=root.querySelector('.play-options'),gear=root.querySelector('[data-video=options]');
  const setOptions=open=>{
    options.hidden=!open;
    gear.setAttribute('aria-expanded',String(open));
    idle.reveal();
  };
  gear.addEventListener('click',()=>setOptions(options.hidden));
  const outside=e=>{if(!options.hidden&&!options.contains(e.target)&&!gear.contains(e.target))setOptions(false);};
  const exitKey=e=>{
    if(e.key!=='Escape')return;
    if(!options.hidden){setOptions(false);gear.focus();}
    else if(root.classList.contains('screen-fit'))fit(false);
  };
  document.addEventListener('pointerdown',outside,true);
  document.addEventListener('keydown',exitKey);
  const loading=root.querySelector('.video-loading');
  let dragging=false,lastVolume=video.volume || 1,keyboardFocus=false;
  const idle=idleControls({
    active:()=>root.isConnected&&(document.fullscreenElement===root||root.classList.contains("screen-fit"))&&!video.paused&&!video.ended,
    blocked:()=>dragging||(keyboardFocus&&!!document.activeElement?.closest('.video-controls'))||!!root.querySelector('[aria-expanded="true"]'),
    show:()=>root.classList.remove('controls-idle'),
    hide:()=>root.classList.add('controls-idle'),
  });
  root.addEventListener('pointermove',()=>{keyboardFocus=false;idle.reveal();});
  root.addEventListener('pointerdown',()=>{keyboardFocus=false;idle.reveal();});
  root.addEventListener('pointerup',()=>idle.reveal());
  root.addEventListener('keydown',()=>{keyboardFocus=true;idle.reveal();});
  root.addEventListener('focusout',()=>{keyboardFocus=false;idle.reveal();});
  root.addEventListener('change',()=>idle.reveal());
  root.addEventListener('fullscreenchange',()=>idle.reveal());
  for(const event of ['play','playing','pause','ended','waiting','seeking','error'])video.addEventListener(event,()=>idle.reveal());
  const togglePlay=()=>{if(!video.currentSrc)return;video.paused?video.play().catch(onError):video.pause();};
  const toggleMute=()=>{if(video.muted || video.volume===0){video.volume=lastVolume || 1;video.muted=false;}else{lastVolume=video.volume;video.muted=true;}};
  function fit(active){
    root.classList.toggle('screen-fit',active);
    document.documentElement.classList.toggle('watch-expanded',active);
    full.setAttribute('aria-pressed',String(active));
    idle.reveal();
  }
  const fullscreen=async()=>{
    if(root.classList.contains('screen-fit'))return fit(false);
    if(document.fullscreenElement)return document.exitFullscreen().catch(onError);
    if(root.requestFullscreen&&document.fullscreenEnabled!==false){
      try{await root.requestFullscreen();return;}catch{/* iPhone supports only native video fullscreen on some versions. */}
    }
    if(root.isConnected)fit(true);
  };
  const pictureInPicture=async()=>{try{await togglePiP(video);}catch(error){onError(error);}};
  const updatePiP=()=>{const supported=supportsPiP(video);pip.disabled=!supported;pip.hidden=!supported;root.dataset.nativePip=String(supported);pip.setAttribute('aria-pressed',String(video.webkitPresentationMode==='picture-in-picture'||document.pictureInPictureElement===video));};
  for(const event of ['loadedmetadata','canplay','playing','webkitpresentationmodechanged','enterpictureinpicture','leavepictureinpicture'])video.addEventListener(event,updatePiP);
  updatePiP();
  function update(){
    const duration=Number.isFinite(video.duration)?video.duration:0;
    seek.disabled=!duration;
    seek.max=String(duration||100);
    if(!dragging)seek.value=String(video.currentTime||0);
    seek.setAttribute('aria-valuetext',timeLabel(video.currentTime||0));
    time.textContent=`${timeLabel(video.currentTime||0)} / ${timeLabel(duration)}`;
    seek.style.setProperty('--played',`${duration?video.currentTime/duration*100:0}%`);
    if(play.dataset.paused!==String(video.paused)){play.dataset.paused=String(video.paused);play.innerHTML=icon(video.paused?'play':'pause');
    play.title=t(video.paused?'play':'pause');play.setAttribute('aria-label',play.title);}
    const silent=video.muted||video.volume===0;
    if(mute.getAttribute('aria-pressed')!==String(silent)){mute.innerHTML=icon(silent?'mute':'volume');mute.title=t(silent?'unmute':'mute');
    mute.setAttribute('aria-label',mute.title);mute.setAttribute('aria-pressed',String(silent));}
    volume.value=String(silent?0:video.volume);
  }
  play.addEventListener('click',togglePlay);
  // The first tap reveals hidden controls without unexpectedly pausing the episode.
  let touchReveal=false;
  video.addEventListener('pointerdown',event=>{touchReveal=event.pointerType==='touch'&&root.classList.contains('controls-idle');});
  video.addEventListener('click',()=>{if(touchReveal){touchReveal=false;idle.reveal();return;}togglePlay();});
  mute.addEventListener('click',toggleMute);full.addEventListener('click',fullscreen);pip.addEventListener('click',pictureInPicture);
  seek.addEventListener('pointerdown',()=>{dragging=true;});
  seek.addEventListener('pointerup',()=>{dragging=false;});seek.addEventListener('pointercancel',()=>{dragging=false;});
  seek.addEventListener('input',()=>{if(Number.isFinite(video.duration))video.currentTime=Math.min(video.duration,Math.max(0,Number(seek.value)));});
  volume.addEventListener('input',()=>{video.volume=Number(volume.value);if(video.volume>0)lastVolume=video.volume;video.muted=video.volume===0;});
  for(const e of ['loadedmetadata','durationchange','timeupdate','play','pause','ended','volumechange','emptied'])video.addEventListener(e,update);
  for(const e of ['waiting','seeking','loadstart'])video.addEventListener(e,()=>{loading.hidden=false;});
  for(const e of ['canplay','playing','seeked','pause','error','ended'])video.addEventListener(e,()=>{loading.hidden=true;});
  update();
  return ()=>{
    document.removeEventListener('pointerdown',outside,true);
    document.removeEventListener('keydown',exitKey);
    if(root.classList.contains('screen-fit'))fit(false);
    for(const event of ['loadedmetadata','canplay','playing','webkitpresentationmodechanged','enterpictureinpicture','leavepictureinpicture'])video.removeEventListener(event,updatePiP);if(soundTimer)saveSound();video.removeEventListener('volumechange',soundChanged);idle.dispose();};
}
