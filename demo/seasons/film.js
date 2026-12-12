'use strict';
(() => {
  const el = s=>document.querySelector(s);
  const film=el('#film'), screen=el('.screen'), video=el('#reel'), poster=el('#still');
  const music=el('#music'), watch=el('.watch'), audio=el('.audio');
  const slots=[...document.querySelectorAll('.chapters a')], words=[...document.querySelectorAll('.words article')];
  const stills=['winter','spring','summer','autumn'];
  const names=['白川鄉的合掌屋雪景','櫻花下的河口湖與富士山','古宇利大橋與沖繩的海','京都楓紅與千本鳥居'];
  const boundaries=[0,5.84,10.97,16.5,24], markers=[1.292,7.08,12.62,18.38];
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const phone=matchMedia('(max-aspect-ratio: 3/4)');
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const begin=markers[0], last=24-1/24;
  let active=0, current=begin, target=begin, run=false, failed=false, soundtrack=false;
  let scrub, scrollAnimation, manualTick=0, seekTo=begin, loading=false;
  const span=()=>Math.max(1,film.offsetHeight-screen.offsetHeight);
  const position=t=>Math.round(span()*clamp((t-begin)/(last-begin),0,1));
  const caption=(button,text)=>{button.title=text;button.setAttribute('aria-label',text)};
  const copy=el('.screen .words');
  const getScene=t=>boundaries.slice(1).findIndex(b=>t<b);
  const lite=()=>reduced.matches || failed;
  const navJump=location.hash.slice(1);
  if(!scrollY&&!location.hash&&!reduced.matches && performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
    screen.classList.add('arrive');
    screen.addEventListener('animationend',e=>{if(e.animationName==='open-right')screen.classList.remove('arrive')});
  }
  function display(t) {
    current=clamp(t,0,last);
    const idx=getScene(current);
    if(active!==idx){
      const hadFocus=words[active].contains(document.activeElement);
      words[active].hidden=true;
      active=idx;
      const panel=words[idx];
      panel.hidden=false;
      if(hadFocus)panel.querySelector('a').focus({preventScroll:true});
      if(!lite()&&window.gsap) gsap.fromTo(panel,{opacity:.12,y:12},{opacity:1,y:0,duration:.43,ease:'power2.out',overwrite:true});
      slots.forEach((a,i)=>i===idx?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
      poster.src='media/'+stills[idx]+'.webp';poster.alt=names[idx];
    }
    // Clear the type for the underwater passage. Let the action lead back to the doors.
    const visualPause=lite()?0:Math.min(clamp((current-14.05)/.42,0,1),clamp((17.41-current)/.42,0,1));
    copy.style.opacity=String(1-visualPause);
    copy.inert=visualPause>.91;
    const focal=idx===0?68:idx===1?62:idx===2?55:49;
    poster.style.objectPosition=focal+'% center';
    // Mobile video already follows the subject in the square master.
    video.style.objectPosition=phone.matches?'50% center':focal+'% center';
    slots.forEach((a,i)=>a.style.setProperty('--p',(100*clamp((current-boundaries[i])/(boundaries[i+1]-boundaries[i]),0,1))+'%'));
  }
  // Keep the last decoded frame on screen while the next seek is in flight.
  function flush(){
    if(run || lite() || video.readyState<1 || video.seeking)return;
    if(Math.abs(video.currentTime-seekTo)>.014)video.currentTime=seekTo;
    else if(seekTo>begin+.025 && video.readyState>=2) video.classList.add('ready');
  }
  function paint(t) {
    if(run)return;
    display(t);
    seekTo=Math.round(current*24)/24;
    if(lite() || t<=begin+.025)video.classList.remove('ready');
    if(!lite())flush();
  }
  video.addEventListener('seeked',()=>{
    if(!lite() && (run||seekTo>begin+.025) && video.readyState>=2)video.classList.add('ready');
    flush();
  });
  video.addEventListener('loadeddata',flush);
  function source(){
    if(failed || loading)return;
    loading=true;
    video.preload='auto';
    video.src='media/'+(phone.matches?'small':'wide')+'.mp4';
    video.load();
  }
  function backup(){
    stop();
    failed=true;watch.hidden=true;
    video.classList.remove('ready');
    paint(current);
  }
  video.addEventListener('error',backup);
  if(!reduced.matches)source();
  function scrollUpdate(progress){
    if(run || reduced.matches || scrollAnimation || manualTick)return;
    target=begin+progress*(last-begin);
    if(progress>0)screen.classList.remove('arrive');
    if(scrub)scrub(target);else paint(target);
  }
  const playhead={time:begin};
  if(window.gsap && window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ignoreMobileResize:true});
    scrub=gsap.quickTo(playhead,'time',{duration:.29,ease:'power2.out',onUpdate:()=>paint(playhead.time)});
    ScrollTrigger.create({trigger:film,start:'top top',end:()=>'+='+span(),onUpdate:self=>scrollUpdate(self.progress),
      onRefresh:self=>scrollUpdate(self.progress)});
  }else window.addEventListener('scroll',()=>scrollUpdate(clamp(scrollY/span(),0,1)),{passive:true});
  function moveTo(t, instant=false){
    stop();screen.classList.remove('arrive');
    scrub?.tween.pause();
    target=t;
    if(reduced.matches || instant || !window.gsap){
      window.scrollTo(0,reduced.matches?0:position(t));
      playhead.time=t;paint(t);return;
    }
    const point={t:current};
    scrollAnimation=gsap.to(point,{t,duration:Math.min(1.4,.38+Math.abs(t-point.t)*.06),ease:'power2.inOut',
      onUpdate:()=>{window.scrollTo(0,position(point.t));paint(point.t)},
      onComplete:()=>{scrollAnimation=null;playhead.time=t;paint(t)}});
  }
  slots.forEach((a,i)=>a.onclick=e=>{e.preventDefault();moveTo(markers[i])});
  function stop(){
    if(scrollAnimation){scrollAnimation.kill();scrollAnimation=null;playhead.time=current}
    if(!run)return;
    run=false;
    video.pause();watch.classList.remove('playing');caption(watch,'播放影片');
    playhead.time=current;
    target=current;seekTo=current;
    // Allow the last programmatic scroll event through before resuming scrubbing.
    cancelAnimationFrame(manualTick);
    manualTick=requestAnimationFrame(()=>{
      manualTick=0;
      if(!run && !scrollAnimation && !reduced.matches && Math.abs(scrollY-position(current))>2)
        scrollUpdate(clamp(scrollY/span(),0,1));
    });
  }
  function ticking(){
    if(!run)return;
    const t=video.currentTime;
    display(t);
    if(!reduced.matches) window.scrollTo(0,position(t));
    if(video.ended || t>=last){stop();return}
    requestAnimationFrame(ticking);
  }
  watch.onclick=async()=>{
    if(run){stop();return}
    stop();source();scrub?.tween.pause();
    screen.classList.remove('arrive');
    run=true;
    const start=current<=begin+.08 || current>=last-.16 ? 0:current;
    video.currentTime=start;
    if(soundtrack)music.currentTime=start;
    watch.classList.add('playing');caption(watch,'暫停影片');
    try{
      await video.play();
      if(!run)return;
      video.classList.add('ready');ticking();
    }catch(err){if(err.name!=='AbortError')backup()}
  };
  function sound(on){
    soundtrack=on;
    audio.setAttribute('aria-pressed',String(on));
    caption(audio,on?'關閉聲音':'開啟聲音');
    if(on){
      music.volume=0;music.currentTime=run?video.currentTime:0;
      music.play().catch(()=>sound(false));
    }
    if(window.gsap)gsap.to(music,{volume:on?.76:0,duration:.45,overwrite:true,onComplete:()=>{if(!soundtrack)music.pause()}});
    else{music.volume=on?.76:0;if(!on)music.pause()}
  }
  audio.onclick=()=>sound(!soundtrack);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(soundtrack)sound(false)}});
  document.addEventListener('film-pause',stop);
  window.addEventListener('wheel',stop,{passive:true});
  window.addEventListener('touchmove',stop,{passive:true});
  ['touchstart','pointerdown'].forEach(event=>window.addEventListener(event,e=>{
    if(!watch.contains(e.target)&&!audio.contains(e.target))stop();
  },{passive:true}));
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||document.querySelector('.expanded'))return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)&&scrollY<=span()){
      e.preventDefault();moveTo(markers[clamp(active+(e.key==='ArrowLeft'?-1:1),0,3)]);
    }else if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' ','Escape'].includes(e.key)&&!(e.key===' '&&(e.target===watch||e.target===audio)))stop();
  });
  reduced.addEventListener('change',()=>{stop();if(!reduced.matches)source();paint(current);window.ScrollTrigger?.refresh()});
  phone.addEventListener('change',()=>{stop();video.classList.remove('ready');loading=false;if(!reduced.matches)source();paint(current)});
  display(begin);
  if(stills.includes(navJump))moveTo(markers[stills.indexOf(navJump)],true);
  // Fine snow keeps the first still alive without advancing the journey.
  const canvas=el('#air'),ctx=canvas.getContext('2d');
  const flakes=Array.from({length:165},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
  let lastDraw=0;
  function snow(ms){
    requestAnimationFrame(snow);
    const visible=!run&&!reduced.matches&&current<begin+.26&&scrollY<innerHeight;
    if(!visible){if(!canvas.hidden)canvas.hidden=true;return}
    if(ms-lastDraw<33)return;
    lastDraw=ms;
    canvas.hidden=false;
    const ratio=Math.min(1.5,devicePixelRatio);
    const w=Math.floor(screen.clientWidth*ratio),h=Math.floor(screen.clientHeight*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle='#fff';
    const time=ms/1000;
    for(const [x,y,z,offset] of flakes){
      const s=(.45+z*z*1.75)*ratio;
      ctx.globalAlpha=(.16+z*.54)*clamp(1-(current-begin)*4,0,1);
      ctx.beginPath();
      ctx.arc((x*w+time*s*5+Math.sin(time*.87+offset)*9+w)%w,(y*h+time*(s*14+7))%h,s,0,2*Math.PI);
      ctx.fill();
    }
  }
  requestAnimationFrame(snow);
})();
