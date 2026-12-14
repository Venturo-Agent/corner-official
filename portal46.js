'use strict';
(()=>{
 const box=document.querySelector('#consult.bay46');
 if(!box)return;
 const find=s=>box.querySelector(s), layer=find('.letter-layer'), paper=find('.paper46'), toggle=find('.bank46 button');
 const calm=matchMedia('(prefers-reduced-motion:reduce)'),water=window.inletSurface?.(box,calm);
 let source,passage,closing=false;
 function onlyView(view){
   layer.inert=view;
   layer.classList.toggle('view-only',view);
   toggle.setAttribute('aria-pressed',view);
   toggle.textContent=view?'繼續詢問':'只看湖景';
   water?.wake();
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
   box.showModal();
   find('#ask-title').focus({preventScroll:true});paper.scrollTop=0;
   water?.start();
   const a=travel(false);
   if(!a)return;
   a.onfinish=()=>a.cancel();
   paper.animate([{opacity:0,transform:'translateY(32px) scale(.98)'},{opacity:1,transform:'none'}],
    {delay:310,duration:590,easing:'cubic-bezier(.2,.75,.26,1)',fill:'backwards'});
 }
 function leave(){
   if(!box.open||closing)return;
   closing=true;const a=travel(true);
   if(!a){box.close();return;}
   if(!layer.inert)paper.animate([{opacity:1},{opacity:0,transform:'translateY(12px)'}],{duration:215,fill:'forwards'});
   a.onfinish=()=>box.close();
 }
 function page(preview){
   paper.scrollTop=0;water?.wake();
   find(matchMedia('(pointer:coarse)').matches?'#ask-title':preview?'.draft textarea':'#place-input').focus({preventScroll:true});
 }
 toggle.onclick=()=>onlyView(!layer.inert);
 box.oncancel=e=>{e.preventDefault();leave()};
 box.addEventListener('close',()=>{
   passage?.cancel();paper.getAnimations().forEach(a=>a.cancel());water?.stop();closing=false;
   source?.focus({preventScroll:true});
 });
 window.cornerLake={enter,page,leave};
})();
