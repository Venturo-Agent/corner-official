'use strict';
(()=>{
 const box=document.querySelector('#consult.bay46');
 if(!box)return;
 const find=s=>box.querySelector(s), layer=find('.letter-layer'), paper=find('.paper46'), toggle=find('.quiet51');
 const calm=matchMedia('(prefers-reduced-motion:reduce)'), guide=window.cornerGuide51;
 const slides=[...box.querySelectorAll('.land51')],caption=find('.forward51 span'),pause=find('.hold51'),where=find('input[name=where]');
 let serial=0, timer, activeSlide=0, cursor=-1, list=[], stalled=false, switching=false, manual=false;
 function stopReel(){
   clearTimeout(timer);serial++;switching=false;
   list=[];cursor=-1;
   for(const slide of slides){slide.classList.remove('now51');slide.removeAttribute('src')}
 }
 function schedule(){
   clearTimeout(timer);
   if(!box.open||closing||stalled||document.hidden||list.length<2)return;
   timer=setTimeout(()=>step(false),6000);
 }
 function pauseReel(value){
   stalled=value;
   pause.setAttribute('aria-label',stalled?'播放換景':'暫停換景');
   pause.classList.toggle('stopped51',stalled);schedule();
 }
 async function step(fromHand){
   clearTimeout(timer);
   if(switching||!list.length||!box.open||closing)return;
   const run=serial;
   switching=true;
   for(let n=0;n<list.length;n++){
     const item=list[(cursor+n+1)%list.length];
     const next=slides[1-activeSlide];
     next.src=item.pic;
     try{await next.decode()}catch{if(run!==serial)return;continue}
     if(run!==serial||!box.open||closing)return;
     if(cursor!==-1&&!fromHand&&(document.hidden||stalled))break;
     slides[activeSlide].classList.remove('now51');
     next.classList.add('now51');activeSlide=1-activeSlide;
     cursor=(cursor+n+1)%list.length;
     caption.textContent=item.label;
     find('.forward51').setAttribute('aria-label',item.label+'，下一張風景');
     break;
   }
   switching=false;schedule();
 }
 function scenes(changed=false){
   clearTimeout(timer);
   switching=false;
   const run=++serial;
   const here=guide.active();
   const key=changed||where.dataset.custom51==='true'?'':here.key;
   const hint=where.value.trim();
   const choices=[{pic:'media/trips/lake-bank.webp',label:'石川縣　柴山潟'},{pic:'media/trips/lake-pier.webp',label:'石川縣　片山津浮御堂'}];
   const show=items=>{
     if(run!==serial||!box.open)return;
     cursor=-1;list=items;
     pause.disabled=find('.forward51').disabled=list.length<2;
     step(false);
   };
   guide.load().then(({routes})=>{
     const matches=guide.match(routes,hint);
     const context=routes.find(t=>t.key===key);
     const trip=context&&(!changed&&(!matches.length||matches.includes(context)))?context:
       matches.find(t=>t.days.length>1)||matches[0]||routes.find(t=>hint&&hint.startsWith(t.country));
     if(!trip){
     if(!hint||/北陸|石川|柴山潟/.test(hint))return show(choices);
     return show(choices.map(x=>({...x,label:'角落風景 · '+x.label})));
   }
     const prefix=({winter:'北陸',spring:'山梨',summer:'沖繩',autumn:'關西',jiangnan:'江南',malaysia:'新馬',hoian:'會安',chiangmai:'清邁',taiwan:'阿里山'})[trip.key]||trip.title.split(/[・，、]/)[0].slice(0,7);
     const pictures=trip.days.map(d=>{
       const scene=(d.caption||d.spot).replace(/^Day\s*\d+\s*/,'').slice(0,26);
       return {pic:d.pic,label:scene.startsWith(prefix)?scene:prefix+'　'+scene};
     });
     const startAt=trip.key===here.key&&here.day?here.day-1:0;
     if(pictures.length===1){
       const more=routes.find(t=>t.key===({spring:'kanto',summer:'okinawa',autumn:'kansai'})[trip.key]);
       const sameArea=({spring:[3],summer:[1,2],autumn:[1]})[trip.key];
       for(const i of sameArea||[]){
         const x=more.days[i];
         if(!pictures.some(d=>x.pic===d.pic))pictures.push({pic:x.pic,label:x.caption||x.spot});
       }
     }
     show(pictures.slice(startAt).concat(pictures.slice(0,startAt)));
   }).catch(()=>show(choices));
 }
 pause.onclick=()=>{manual=true;pauseReel(!stalled)};
 find('.forward51').onclick=()=>step(true);
 document.addEventListener('visibilitychange',schedule);
 calm.addEventListener('change',()=>{if(!manual)pauseReel(calm.matches)});
 find('.svc-places')?.addEventListener('change',()=>queueMicrotask(()=>scenes(true)));
 where.addEventListener('change',()=>{where.dataset.custom51='true';scenes(true)});

 let source,passage,closing=false;
 function onlyView(view){
   layer.inert=view;
   layer.classList.toggle('view-only',view);
   toggle.setAttribute('aria-pressed',view);
   toggle.textContent=view?'繼續詢問':'只看風景';

 }
 function travel(out){
   if(calm.matches||!box.animate)return null;
   const rect=(source.querySelector('.door-mark')||source).getBoundingClientRect();
   const x=Math.round(rect.x+rect.width*.5),y=Math.round(rect.y+rect.height*.5);
   const far=Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+10;
   const ring=r=>'circle('+r+'px at '+x+'px '+y+'px)';
   const first=out?getComputedStyle(box).clipPath:ring(9);
   passage?.cancel();
   const current=first==='none'?ring(far):first;
   passage=box.animate([{clipPath:current},{clipPath:out?ring(6):ring(far)}],{
    duration:out?500:820,easing:out?'cubic-bezier(.65,0,.72,.35)':'cubic-bezier(.52,.03,.13,1)',fill:'both'
   });
   return passage;
 }
 function enter(btn){
   if(box.open)return;
   source=btn;closing=false;onlyView(false);
   if(btn.hasAttribute('data-guide-consult'))delete where.dataset.custom51;
   box.showModal();
   find('#ask-title').focus({preventScroll:true});paper.scrollTop=0;
   if(!manual)pauseReel(calm.matches||!!navigator.connection?.saveData);
   queueMicrotask(()=>scenes());
   const a=travel(false);
   if(!a)return;
   a.onfinish=()=>a.cancel();
   paper.animate([{opacity:0,transform:'translateY(32px) scale(.98)'},{opacity:1,transform:'none'}],
    {delay:310,duration:590,easing:'cubic-bezier(.2,.75,.26,1)',fill:'backwards'});
 }
 function leave(){
   if(!box.open||closing)return;
   closing=true;clearTimeout(timer);const a=travel(true);
   if(!a){box.close();return;}
   if(!layer.inert)paper.animate([{opacity:1},{opacity:0,transform:'translateY(12px)'}],{duration:215,fill:'forwards'});
   a.onfinish=()=>box.close();
 }
 function page(preview){
   paper.scrollTop=0;
   find(matchMedia('(pointer:coarse)').matches?'#ask-title':preview?'.draft textarea':'#place-input').focus({preventScroll:true});
 }
 toggle.onclick=()=>onlyView(!layer.inert);
 box.oncancel=e=>{e.preventDefault();leave()};
 box.addEventListener('close',()=>{
   passage?.cancel();paper.getAnimations().forEach(a=>a.cancel());stopReel();caption.textContent='沿途風景';closing=false;
   source?.focus({preventScroll:true});
 });
 window.cornerLake={enter,page,leave};
})();
