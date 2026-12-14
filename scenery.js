/* 取景框與景深。捲動只讀位置，不攔截滾輪、觸控或瀏覽器返回。 */
(() => {
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const touch=matchMedia('(hover:none), (pointer:coarse)');
 const clamp=t=>Math.min(1,Math.max(0,t));
 const ease=t=>(t=clamp(t), t*t*(3-2*t));
 const blend=(a,b,n)=>a+(b-a)*n;
 const set=(el,k,v)=>el.style.setProperty('--'+k,v);
 const precision=v=>Math.round(v*1000)/1000;
 // 四周固定於原始版心。變動的是取景孔本身，不拉伸景物。
 function shape(kind,w,h,k) {
   const d=w*k, v=h*k;
   if(kind==='corner'){
     const a=Math.min(w*.362,116)*k,b=Math.min(48,h*.26)*k,r=Math.min(19*k,a/5,b*.46);
     const x=w-a,y=h-b;
     return 'M0 0H'+w+'V'+(y-r)+'Q'+w+' '+y+' '+(w-r)+' '+y+'H'+(x+r)+'Q'+x+' '+y+' '+x+' '+(y+r)+'V'+(h-r)+'Q'+x+' '+h+' '+(x-r)+' '+h+'H0Z';
   }
   if(kind==='fan'){
     return `M0 ${.5*v}C${.13*d} ${.02*v} ${w-.54*d} 0 ${w-.18*d} 0H${w}V${h-.38*v}Q${w} ${h} ${w-.29*d} ${h}H0Z`;
   }
   if(kind==='swell'){
     return `M0 ${.37*v}C${w*.38} ${.45*v} ${w*.44} ${-.035*v} ${w} 0V${h-.22*v}C${w*.6} ${h-.27*v} ${w*.55} ${h+.04*v} 0 ${h}Z`;
   }
   if(kind==='moon'){
     const e=.5*v,f=.5*d;
     return `M${f} 0H${w-f}C${w-.224*d} 0 ${w} ${.224*v} ${w} ${e}V${h-e}C${w} ${h-.224*v} ${w-.224*d} ${h} ${w-f} ${h}H${f}C${.224*d} ${h} 0 ${h-.224*v} 0 ${h-e}V${e}C0 ${.224*v} ${.224*d} 0 ${f} 0Z`;
   }
   if(kind==='door'){
     return `M0 ${v*.19}Q0 ${v*.11} ${d*.075} ${v*.11}H${d*.16}C${d*.28} ${v*.11} ${d*.32} 0 ${d*.48} 0H${w-d*.48}C${w-d*.32} 0 ${w-d*.28} ${v*.11} ${w-d*.16} ${v*.11}H${w-.075*d}Q${w} ${v*.11} ${w} ${v*.19}V${h}H0Z`;
   }
   return `M0 ${h}V${v*.57}C0 ${v*.18} ${d*.22} 0 ${d*.5} 0H${w-.5*d}C${w-.22*d} 0 ${w} ${v*.18} ${w} ${v*.57}V${h}Z`;
 }
 function scene(el){
   const kind=el.dataset.scene, link=el.closest('a')||el, pane=el.querySelector('.pane');
   const path=el.querySelector('.tracing path'),plate=el.closest('.hotel-gallery'),badge=el.querySelector('.days-mark');
   const left=kind==='door'&&plate.querySelector('.small');
   const s={el,kind,link,pane,path,plate,badge,left,over:false,focused:false,px:0,py:0,depth:null,near:0,x:0,y:0};
   const aim=e=>{
     if(e.pointerType==='touch')return;
     s.px=e.clientX;s.py=e.clientY;s.over=true;wake();
   };
   const out=()=>{s.over=false;wake()};
   // 捲動時相片經過靜止的游標，也應該先看見設計好的畫面。
   link.addEventListener('pointerenter',e=>{if(performance.now()-scrolled>160)aim(e)});
   link.addEventListener('pointermove',aim);
   link.addEventListener('pointerleave',out);
   link.addEventListener('pointercancel',out);
   link.addEventListener('focus',()=>{s.focused=link.matches(':focus-visible');wake()});
   link.addEventListener('blur',()=>{s.focused=false;out()});
   return s;
 }
 const scenes=Array.from(document.querySelectorAll('[data-scene]'),scene);
 let request=0,previous=0,scrolled=-200;
 function wake(){
   if(!request)request=requestAnimationFrame(draw);
 }
 function draw(now){
   request=0;
   const time=Math.min(now-previous,34);previous=now;
   const calm=reduce.matches, hand=touch.matches, vh=innerHeight;
   let repeat=false;
   const locations=scenes.map(s=>s.el.getBoundingClientRect());
   scenes.forEach((s,i)=>{
     const {el,kind,pane,path,plate,badge,left}=s;
     const {top,width:w,height:h,bottom,left:l}=locations[i];
     if(!w||bottom< -180||top>vh+220){s.depth=null;s.over=false;return}
     const center=(top+h*.5)/vh;
     const raw=calm ? .44 : clamp((vh-top)/(vh+h));
     const inside=s.over&&!calm&&s.px>=l&&s.px<=l+w&&s.py>=top&&s.py<=bottom;
     const guided=hand&&!calm&&!s.over;
     const auto=guided?ease((.49-center)/.235)*(1-ease((.13-center)/.27)):0;
     const goal=calm?(kind==='corner'?1:0):(s.over||s.focused?1:auto);
     const smooth=(a,b,delay)=>{
       if(calm||a===null||Math.abs(b-a)<.00075)return b;
       repeat=true;return blend(a,b,1-Math.exp(-time/delay));
     };
     s.depth=smooth(s.depth,raw,124);
     s.near=smooth(s.near,goal,goal>s.near?208:265);
     s.x=smooth(s.x,inside?clamp((s.px-l)/w)*2-1:0,150);
     s.y=smooth(s.y,inside?clamp((s.py-top)/h)*2-1:0,150);
     const t=precision(s.depth),n=precision(s.near),enter=calm?1:ease((t-.03)/.36);
     const track=inside&&!hand&&kind!=='corner'&&kind!=='inset';
     const cx=track?s.px-l:left?29:w-29, cy=track?s.py-top:h-29;
     const key=[t,n,precision(s.x),precision(s.y),cx,cy,w,h,track,calm,hand].join();
     if(s.rendered===key)return;
     s.rendered=key;
     set(el,'past',t);set(el,'near',n);set(el,'in',enter);set(el,'dx',s.x);set(el,'dy',s.y);
     if(plate&&kind==='door')set(plate,'glide',t);
     if(kind!=='corner'&&kind!=='inset'){
       el.classList.toggle('tracking',track);
       set(el,'cx',cx+'px');set(el,'cy',cy+'px');
     }
     if(kind==='ridge'){
       // 山前原照不變，紙面從下往上退，露出照片原有的天空。
       const lift=calm?0:ease((t-.49)/.30);
       set(el,'horizon',(68 - 14*enter - 98*lift)+'%');
       // 以畫面中的接觸點為中心，風景由內往外暈開。
       if(inside&&!s.origin){
         s.origin=true;
         set(el,'origin',(100*clamp((s.px-l)/w))+'% '+(100*clamp((s.py-top)/h))+'%');
       }
       if(n<.012&&!inside){s.origin=false;el.style.removeProperty('--origin')}
       set(el,'spread',(147*(1-Math.pow(1-n,.56))-33)+'%');
       set(el,'melt',lift);
       return;
     }
     if(kind==='inset')return;
     if(kind==='corner'&&el.dataset.cover){
       pane.style.clipPath='url(#cover-'+el.dataset.cover+')';
       return;
     }
     const open=calm?0:ease((t-.41)/.39);
     const arc=kind==='corner'?1:.76+.24*enter-.5*open;
     const k=arc*(1-ease(n));
     const edge=shape(kind,w,h,k);
     pane.style.clipPath='path("'+edge+'")';
     if(path){
       path.setAttribute('d',edge);
       const mirror=kind==='fan'||kind==='door'?-1:1;
       path.setAttribute('transform','translate('+(mirror*k*w*.018)+' '+(-k*w*.018)+')');
     }
     if(badge){
       const p=ease((n-.15)/.55);
       badge.style.opacity=String(1-.95*Math.sin(Math.PI*p));
       badge.style.top=p>.5?'18px':'auto';
       badge.style.bottom=p>.5?'auto':'0';
       badge.classList.toggle('on-print',p>.5);
     }
   });
   if(repeat)wake();
 }
 window.addEventListener('scroll',()=>{
   scrolled=performance.now();
   for(const s of scenes)s.over=false;
   wake();
 },{passive:true});
 for(const name of ['resize','pageshow','load'])window.addEventListener(name,wake,{passive:true});
 for(const q of [reduce,touch])q.addEventListener('change',wake);
 const observer=new ResizeObserver(wake);
 for(const s of scenes)observer.observe(s.el);
 document.fonts.ready.then(wake);
 wake();
})();
