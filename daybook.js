'use strict';
/* One instance per visible trip. Motion is decorational; the links work by themselves. */
window.mountDaybook=function(krPanel,options={}){
 const one=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
 const still=matchMedia('(prefers-reduced-motion: reduce)'),g=window.gsap;
 const clamp=x=>Math.max(0,Math.min(1,x)), normal=()=>!still.matches&&!!g;
 const krDayLinks=all('.busan-stations a',krPanel), krDays=all('.busan-day',krPanel);
 let albumMotion=null;
 // One cast, one track. Transit is interruptible: a fresh click starts
 // at the character's actual position, even mid-flight.
 const line=one('.busan-stations',krPanel),traveler=one('.kr-traveler',line);
 line.style.setProperty('--station-edge',(50/krDays.length)+'%');
 let placeInLine=0,station=0,journeyFrame=0,dayFlight=null;
 const linePos=p=>{placeInLine=p;traveler.style.left=((.5+p)*100/krDays.length)+'%'};
 function walkTo(next,animate=true){
   cancelAnimationFrame(journeyFrame);
   const origin=placeInLine,delta=next-origin,span=Math.abs(delta);
   const direction=delta<0?-1:1;
   station=next;
   krDayLinks.forEach((a,i)=>{
     if(i===next)a.setAttribute('aria-current','location');
     else a.removeAttribute('aria-current');
   });
   const actor=Number(krDayLinks[next].dataset.actor||next%5+1);
   const gait=[0,1,2,3,4,1,2,3,0,1][actor-1];
   traveler.dataset.day=actor;
   traveler.dataset.face=direction;
   const style=traveler.style;
   const arrive=()=>{
     linePos(next);
     traveler.removeAttribute('data-moving');
     for(const key of ['--leap','--lean','--shade','--swing','--step','--wing','--wake','--ink'])style.removeProperty(key);
     journeyFrame=0;
   };
   if(!animate||!normal()||span<.01){arrive();return}
   const startTime=performance.now(),duration=Math.min(1280,695+span*165);
   const small=matchMedia('(max-width:800px),(max-height:540px)').matches;
   const steps=Math.max(1,Math.round(span*(small?1.6:2.7)));
   const jumps=Math.max(1,Math.round(span));
   traveler.dataset.moving='true';
   const draw=now=>{
     const t=clamp((now-startTime)/duration);
     if(t>=1){arrive();return}
     const p=t*t*(3-2*t),envelope=Math.min(1,t*9,(1-t)*10);
     const step=Math.sin(p*steps*Math.PI*2)*envelope;
     const leap=Math.abs(Math.sin(p*jumps*Math.PI));
     const wing=Math.sin(t*Math.PI*2*(steps+1))*envelope;
     const swing=Math.sin(p*jumps*Math.PI*2)*envelope;
     const lift=[.23*Math.abs(step),leap,.16*(1+step),.19*Math.abs(step),.47*envelope+.23*wing][gait];
     linePos(origin+p*delta);
     style.setProperty('--leap',(-lift*(small?8:16)).toFixed(1)+'px');
     style.setProperty('--lean',[-3*step,-11*swing,6*step,2.3*step,-6*swing][gait].toFixed(1)+'deg');
     style.setProperty('--shade',String(1-lift*.55));
     style.setProperty('--swing',String(leap));
     style.setProperty('--step',String(step));
     style.setProperty('--wing',String(wing));
     style.setProperty('--wake',String(envelope));
     style.setProperty('--ink',String(Math.min(1,.48+t*6)));
     journeyFrame=requestAnimationFrame(draw);
   };
   journeyFrame=requestAnimationFrame(draw);
 }
 // Mobile Safari can restore the old scroll when its initial layout refresh
 // overlaps a long jump. Reconcile that jump only until the next user input.
 let landing=null;
 function settle(day){
   const token=landing={day};
   const align=()=>{
     if(landing!==token||krPanel.hidden||location.hash!=='#'+day.id||!day.getClientRects().length)return;
     const gap=day.getBoundingClientRect().top-parseFloat(getComputedStyle(day).scrollMarginTop);
     if(Math.abs(gap)>2)window.scrollTo({top:Math.round(scrollY+gap),behavior:'instant'});
   };
   requestAnimationFrame(()=>requestAnimationFrame(align));
   setTimeout(align,145);
   setTimeout(()=>{if(landing===token){align();landing=null;dayTracker()}},410);
 }
 function dayTracker(){
   if(krPanel.hidden||dayFlight||landing||krDays.length===1)return;
   const needle=Math.max(190,Math.min(innerHeight*.37,280));
   let current=0;
   for(let i=1;i<krDays.length;i++){
     if(krDays[i].getBoundingClientRect().top>needle)break;
     current=i;
   }
   if(current!==station)walkTo(current);
 }
 function releaseDay(){
   landing=null;
   if(!dayFlight)return;
   dayFlight.kill();
   dayFlight=null;
   dayTracker();
 }
 function visitDay(day,record=false,keyboard=false){
   if(!day||!krDays.includes(day))return;
   landing=null;
   options.prepare?.();
   const hash='#'+day.id;
   if(record&&location.hash!==hash)history.pushState(options.state||{},'',hash);
   const next=krDays.indexOf(day),distance=next-station;
   const y=day.getBoundingClientRect().top+scrollY-parseFloat(getComputedStyle(day).scrollMarginTop);
   const short=normal()&&record&&Math.abs(y-scrollY)<Math.max(1500,innerHeight*1.48);
   if(dayFlight)dayFlight.kill();
   dayFlight=null;
   walkTo(next,record);
   if(short&&Math.abs(y-scrollY)>3){
     const state={y:scrollY};
     dayFlight=g.to(state,{y,duration:.55,ease:'power2.inOut',onUpdate:()=>{
       window.scrollTo({top:Math.round(state.y),behavior:'instant'});
     },onComplete:()=>{
       dayFlight=null;settle(day);
     }});
   }else{
     window.scrollTo({top:Math.round(y),behavior:'instant'});
     settle(day);
     if(record&&normal()&&distance){
       g.fromTo(one('.kr-spread',day),{x:Math.sign(distance)*22,opacity:.75},
         {x:0,opacity:1,duration:.41,ease:'power2.out',overwrite:true,clearProps:'transform,opacity'});
     }
   }
   if(keyboard)one('h4',day).focus({preventScroll:true});
   options.paint?.();
 }
 window.addEventListener('wheel',e=>{if(!line.contains(e.target)||Math.abs(e.deltaY)>=Math.abs(e.deltaX))releaseDay()},{passive:true});
 window.addEventListener('pointerdown',releaseDay,{passive:true});
 window.addEventListener('keydown',releaseDay,{capture:true});
 line.addEventListener('keydown',event=>{
   if(event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();
   const i=krDayLinks.indexOf(event.target);
   const next=Math.max(0,Math.min(krDays.length-1,event.key==='Home'?0:event.key==='End'?krDays.length-1:i+(event.key==='ArrowRight'?1:-1)));
   krDayLinks[next].focus({preventScroll:true});
   visitDay(krDays[next],true);
 });
 let startInLine=null,suppressLineClick=0,lastHorizontal=0;
 line.addEventListener('pointerdown',event=>{
   if(event.isPrimary&&event.button===0)startInLine={x:event.clientX,y:event.clientY,id:event.pointerId};
 });
 line.addEventListener('pointercancel',()=>startInLine=null);
 line.addEventListener('pointerup',event=>{
   if(!startInLine||event.pointerId!==startInLine.id)return;
   const dx=event.clientX-startInLine.x,dy=event.clientY-startInLine.y;
   startInLine=null;
   if(Math.abs(dx)<38||Math.abs(dx)<Math.abs(dy)*1.7)return;
   suppressLineClick=performance.now()+400;
   const day=krDays[station+(dx<0?1:-1)];
   if(day)visitDay(day,true);
 });
 line.addEventListener('click',event=>{
   if(event.detail&&performance.now()<suppressLineClick){
     event.stopImmediatePropagation();event.preventDefault();
   }
 },true);
 line.addEventListener('wheel',event=>{
   if(event.ctrlKey||Math.abs(event.deltaX)<8||Math.abs(event.deltaX)<Math.abs(event.deltaY)*2)return;
   const day=krDays[station+Math.sign(event.deltaX)];
   if(!day)return;
   event.preventDefault();
   if(performance.now()-lastHorizontal<650)return;
   lastHorizontal=performance.now();
   visitDay(day,true);
 },{passive:false});

 // Use the native document scroll. Only the visual layers move. The day's
 // title, times, food text and links are available even halfway through a wipe.
 function bindAlbum(visible){
   if(!visible||!normal()||!window.ScrollTrigger){
     if(albumMotion){albumMotion.revert();albumMotion=null}
     return;
   }
   if(albumMotion)return;
   albumMotion=g.context(()=>{
     krDays.forEach((day,index)=>{
       const focus=one('.kr-sight',day),ground=one('.kr-ground',focus);
       const picture=one('.kr-landscape',focus),motif=one('.kr-motif',focus);
       const marks=one('.kr-trace',focus),meal=one('.kr-meal',day),ink=one('.kr-steam',meal);
       const side=index%2?-1:1;
       const papers=g.timeline({defaults:{ease:'power2.out'},scrollTrigger:{
         trigger:focus,start:'top 104%',end:'top 43%',scrub:.24
       }});
       const points=side===1?'-8% 4%,25% -9%,67% 21%,85% 9%,110% 17%':'-8% 20%,24% 9%,47% 31%,82% 6%,110% 14%';
       papers.fromTo(ground,{y:38,opacity:.28},{y:0,opacity:1,duration:.47},0)
        .fromTo(picture,{clipPath:'polygon(-8% -37%,110% -37%,'+points.split(',').reverse().join(',')+')',y:20},
          {clipPath:'polygon(-8% -37%,110% -37%,110% 122%,85% 121%,64% 122%,24% 114%,-8% 125%)',y:0,duration:.79,ease:'power1.inOut'},.02)
        .fromTo(marks,{opacity:0,y:12},{opacity:1,y:0,duration:.4},.38);
       // Each print has its own entrance: steps, a cat peeking out, the
       // beacon at the breakwater, the hanging lantern, a gull in flight.
       const from=[
         {xPercent:-48,yPercent:-12,rotation:-12},
         {xPercent:-11,yPercent:26,rotation:-9},
         {yPercent:32,scale:.72,rotation:5},
         {yPercent:-6,rotation:28},
         {xPercent:104,yPercent:-28,rotation:16}
       ][index%5];
       papers.fromTo(motif,{...from,opacity:0},{xPercent:0,yPercent:0,scale:1,rotation:0,opacity:1,
          duration:.6,ease:index===4?'sine.out':'back.out(1.52)'},.38);
       if(!index)papers.fromTo(focus,{'--sunrise':'57%'},{'--sunrise':'0%',duration:.6},0);
       const waves=all('.kr-wave,.kr-line',marks);
       if(waves.length)papers.fromTo(waves,{strokeDasharray:'800 800',strokeDashoffset:800},
         {strokeDashoffset:0,duration:.52,stagger:.033,ease:'sine.inOut'},.41);
       const detail=one('.kr-second',focus);
       if(detail)papers.fromTo(detail,{xPercent:-11,yPercent:14,rotation:-6},{xPercent:0,yPercent:0,rotation:0,duration:.58},.31);
       // A little optical depth within each opening, without reflow or pinning.
       g.fromTo(all('img',picture),{scale:1.095,yPercent:-3.55},{
         scale:1.095,yPercent:3.55,ease:'none',
         scrollTrigger:{trigger:focus,start:'top bottom',end:'bottom top',scrub:.38}
       });
       const landing=g.timeline({scrollTrigger:{trigger:meal,start:'top 108%',end:'top 73%',scrub:.23}});
       landing.fromTo(one('.kr-dish',meal)||one('.dish-drawing',meal),{yPercent:-23,xPercent:-9*side,rotation:12*side,scale:1.07,opacity:.2},
         {yPercent:0,xPercent:0,rotation:[-4,4,-4,3,4][index%5],scale:1,opacity:1,duration:.78,ease:'back.out(1.28)'},0)
        .fromTo(one('figcaption',meal),{y:13,opacity:.64},{y:0,opacity:1,duration:.57,ease:'sine.out'},.27);
       if(ink)landing.fromTo(all('path',ink),{strokeDasharray:'92 92',strokeDashoffset:92,opacity:0},
         {strokeDashoffset:0,opacity:1,stagger:.046,duration:.43,ease:'power1.out'},.48);
     });
   },krPanel);
 }
 walkTo(0,false);
 const onClick=link=>link.onclick=event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   link.closest('dialog')?.close();
   visitDay(document.getElementById(link.hash.slice(1)),true,!event.detail);
 };
 krDays.forEach(day=>all('a[href="#'+day.id+'"]').forEach(onClick));
 still.addEventListener('change',()=>{walkTo(station,false);if(!options.prepare)bindAlbum(true)});
 return {visitDay,bindAlbum,dayTracker,releaseDay};
};
(()=>{
 document.querySelectorAll('[data-summary]').forEach(button=>button.onclick=()=>{
   const d=document.getElementById(button.dataset.summary);d.showModal();d.scrollTop=0;
 });
 document.querySelectorAll('[data-journey-ask]').forEach(button=>button.onclick=()=>{
   button.closest('dialog').close();document.querySelector('#itinerary .consult').click();
 });
 const tour=document.querySelector('#itinerary.daybook');
 if(!tour)return;
 const header=document.querySelector('.route-top, .index');
 const measure=()=>tour.style.setProperty('--kr-bar',header.offsetHeight+'px');
 measure();
 new ResizeObserver(measure).observe(header);
 const book=window.mountDaybook(tour);
 book.bindAlbum(true);
 let ticking=false;
 window.addEventListener('scroll',()=>{
   if(!ticking)requestAnimationFrame(()=>{ticking=false;book.dayTracker()});
   ticking=true;
 },{passive:true});
 let first=location.hash;
 const sync=()=>{
   if(/^#day-[1-9]$/.test(location.hash))book.visitDay(document.getElementById(location.hash.slice(1)));
 };
 sync();
 window.addEventListener('popstate',sync);
 window.addEventListener('load',()=>{if(first===location.hash&&first.startsWith('#day-'))requestAnimationFrame(sync)},{once:true});
})();
document.querySelectorAll('[data-copy-place]').forEach(btn=>{
  btn.addEventListener('click',async()=>{
    let copied=false;
    const text=btn.dataset.copyPlace;
    try{await navigator.clipboard.writeText(text);copied=true}catch{
      const range=document.createRange(),selection=getSelection();
      range.selectNodeContents(btn.closest('address').querySelector('.food-place'));
      selection.removeAllRanges();selection.addRange(range);
      try{copied=document.execCommand('copy')}catch{}
      if(copied)selection.removeAllRanges();
    }
    btn.setAttribute('aria-live','polite');
    btn.textContent=copied?'已複製':'已選取地址';
    clearTimeout(btn.resetTimer);
    btn.resetTimer=setTimeout(()=>btn.textContent='複製地點',2000);
  });
});
