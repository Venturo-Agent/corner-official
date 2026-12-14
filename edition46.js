'use strict';
(()=>{
 const $=(s,root=document)=>root.querySelector(s);
 const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 // A one-time demonstration. It never captures a gesture or delays entering the hall.
 const hall=$('.entrance41 .panorama');
 // A hash change can collapse several thousand pixels of a previously open Korean
 // daybook. Let the guide finish sizing before re-aligning the newly visible intro.
 if(hall)window.addEventListener('hashchange',()=>{
   const id=location.hash.slice(1);
   if(!/^destination-[a-z]+$/.test(id))return;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     const page=document.getElementById(id);
     if(location.hash==='#'+id&&page&&!page.hidden){
       const section=$('#classics');
       if(Math.abs(section.getBoundingClientRect().top)>100)section.scrollIntoView({block:'start',behavior:'instant'});
     }
   }));
 });
 if(hall&&(!location.hash||location.hash==='#top')){
  let first=true;
  try{first=!sessionStorage.getItem('corner-tour46')}catch{}
  if(first){
   const overlay=document.createElement('div');
   overlay.className='hint46';overlay.setAttribute('aria-hidden','true');
   overlay.innerHTML='<i></i><span>點選旅人，或往下滑<svg viewBox="0 0 22 24"><path d="M11 2v18m-7-7 7 7 7-7"/></svg></span>';
   hall.append(overlay);
   const events=['wheel','pointerdown','keydown','touchstart','scroll'];
   const finish=()=>{
    if(!overlay.isConnected||overlay.classList.contains('faded'))return;
    events.forEach(n=>window.removeEventListener(n,finish,true));
    overlay.classList.add('faded');setTimeout(()=>overlay.remove(),360);
    try{sessionStorage.setItem('corner-tour46','seen')}catch{}
   };
   events.forEach(n=>window.addEventListener(n,finish,{passive:true,capture:true}));
   setTimeout(finish,3450);
  }
 }
 const tabs=all('.tab46 a'),days=all('.day46'),bar=$('.tab46');
 if(days.length){
  const overview=$('#overview46'),runner=$('.stitch46');
  const snowRoute=!!bar.closest('[data-land=ski]');
  function showDay(dest){
    const far=snowRoute&&Math.abs(dest.getBoundingClientRect().top-bar.offsetHeight)>innerHeight*1.4;
    dest.scrollIntoView({behavior:calm.matches||far?'instant':'smooth',block:'start'});
  }
  $('.open46').onclick=()=>overview.showModal();
  all('a',overview).forEach(link=>link.onclick=e=>{
    if(e.ctrlKey||e.metaKey)return;
    e.preventDefault();overview.close();
    const dest=document.getElementById(link.hash.slice(1));
    showDay(dest);
    dest.tabIndex=-1;dest.focus({preventScroll:true});history.pushState({},'',link.hash);
  });
  let active=-1;
  function moveRunner(tab,slide){
    const idx=tabs.indexOf(tab);
    Array.from(runner.children).forEach((pic,i)=>pic.hidden=i!==idx);
    runner.dataset.stamp=tab.dataset.engraving;
    const x=tab.offsetLeft+(tab.offsetWidth-runner.offsetWidth)/2;
    const start=runner.getBoundingClientRect().left-bar.getBoundingClientRect().left+bar.scrollLeft;
    runner.getAnimations().forEach(anim=>anim.cancel());
    runner.style.transform='translateX('+x+'px)';
    if(!slide||calm.matches||Math.abs(start-x)<2)return;
    if(snowRoute){
      runner.animate([{transform:'translateX('+start+'px)'},{transform:'translateX('+x+'px)'}],{duration:560,easing:'cubic-bezier(.3,.65,.2,1)'});
      return;
    }
    const way=Math.sign(x-start);
    const id=tab.dataset.engraving;
    const motion=/rail|taiwan-2|malaysia-2/.test(id)?'ride':/bali-3|egypt-1|diving/.test(id)?'sail':/lantern|blossom|leaf|bali-2|turkey-2|ski-3/.test(id)?'float':/temple|gate|shrine|castle|torii|bali-1/.test(id)?'print':'glide';
    runner.dataset.motion=motion;
    const frames=Array.from({length:25},(_,i)=>{
      const t=i/24, phase=Math.sin(t*Math.PI), wave=Math.sin(4*t*Math.PI)*phase;
      const [y,r,z]={ride:[wave*1.4,0,1],sail:[wave*3-2*phase,9*wave*way,1],float:[-15*phase,way*phase*20,1-.16*phase],print:[-3*phase,0,1-.28*phase],glide:[-8*phase,4*wave,1]}[motion];
      return {transform:'translate('+(start+(x-start)*t)+'px,'+y+'px) rotate('+r+'deg) scale('+z+')'};
    });
    runner.animate(frames,{duration:motion==='float'?980:755,easing:'cubic-bezier(.38,.05,.17,1)'});
  }
  new ResizeObserver(()=>moveRunner(tabs[Math.max(0,active)],false)).observe(bar);
  let headed=null,release=0;
  const mark=()=>{
   const edge=bar.getBoundingClientRect().height+Math.min(130,innerHeight*.18);
   const n=headed??Math.max(0,days.filter(day=>day.getBoundingClientRect().top<=edge).length-1);
   if(active===n)return;
   tabs.forEach((a,i)=>i===n?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
   moveRunner(tabs[n],active>=0);active=n;
   const tab=tabs[n],a=tab.getBoundingClientRect(),b=bar.getBoundingClientRect();
   if(a.left<b.left||a.right>b.right)bar.scrollTo({left:bar.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior:calm.matches?'instant':'smooth'});
  };
  function seek(idx){
    headed=idx;clearTimeout(release);mark();
    release=setTimeout(()=>{headed=null;mark()},1100);
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();seek(i);history.pushState({},'',tab.hash);
      showDay(days[i]);
    });
    tab.addEventListener('keydown',e=>{
      const n=i+({ArrowLeft:-1,ArrowRight:1}[e.key]||0);
      if(n!==i&&tabs[n]){e.preventDefault();tabs[n].focus({preventScroll:true});tabs[n].click()}
    });
  });
  if(snowRoute)all('.range53 a.segment53').forEach(link=>link.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const idx=tabs.findIndex(t=>t.hash===link.hash);
    if(idx===-1)return;
    e.preventDefault();tabs[idx].click();
    if(!e.detail)tabs[idx].focus({preventScroll:true});
  }));
  // A deliberate horizontal swipe on a photo moves one stop. Keep vertical reading and pinch zoom native.
  days.forEach((day,i)=>{
   const photo=$('.print47 button,.wild53',day);let begin=null;
   if(!photo)return;
   photo.addEventListener('touchstart',e=>{begin=e.touches.length===1?e.touches[0]:null},{passive:true});
   photo.addEventListener('touchcancel',()=>{begin=null},{passive:true});
   photo.addEventListener('touchend',e=>{
    const start=begin;begin=null;
    if(!start||e.touches.length||!e.changedTouches.length)return;
    const p=e.changedTouches[0],x=p.clientX-start.clientX,y=p.clientY-start.clientY;
    if(Math.abs(x)>Math.max(53,Math.abs(y)*1.65)&&tabs[i-Math.sign(x)]){
     if(e.cancelable)e.preventDefault();tabs[i-Math.sign(x)].click();
    }
   },{passive:false});
  });
  for(const event of ['wheel','touchstart'])addEventListener(event,()=>{if(headed!==null){headed=null;mark()}},{passive:true});
  addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark();
 }
 if(!calm.matches&&'IntersectionObserver' in window){
  const seen=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
    if(!isIntersecting)return;
    seen.unobserve(target);
    target.animate([{clipPath:'inset(0 0 13% 0)',transform:'translateY(20px)'},{clipPath:'inset(0)',transform:'none'}],{duration:830,easing:'cubic-bezier(.16,.65,.24,1)'});
  }),{threshold:.08});
  all('.spread46 figure,.pair46 img,.studio46 figure').forEach(el=>seen.observe(el));
 }
 all('.studio46 details').forEach(el=>el.ontoggle=()=>{
   if(el.open)all('.studio46 details[open]').filter(d=>d!==el).forEach(d=>d.open=false);
 });
})();
