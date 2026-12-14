'use strict';
window.mountEntrance41 = ({stage,atlas,header,routes,destinations,onVisit,onGuide,onBack})=>{
 const hall=stage.querySelector('.entrance41'), find=s=>hall.querySelector(s);
 const strip=find('.departures'), pins=find('.travellers'), arch=find('.arch41'), through=find('.through');
 const arrival=atlas.querySelector('.arrival');
 const art=new Map([...arrival.querySelectorAll('[data-opening]')].map(el=>[el.dataset.opening,el]));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // The two group photographs have different poses and rows. Each outline uses
 // source pixels (x, y, right, bottom, label x) and a local hit polygon.
 const cast=[
  ['taiwan','台灣','阿里山',[271,193,547,857,491,'45% 0,100% 0,100% 23%,86% 35%,76% 100%,0 100%,0 51%,23% 45%'],[0,410,310,1451,236,'0 0,100% 0,100% 19%,73% 28%,52% 55%,39% 100%,0 100%']],
  ['bali','峇里島','德哥拉朗',[476,260,636,844,578,'0 15%,35% 15%,39% 0,100% 0,100% 35%,66% 100%,0 100%,14% 24%'],[242,490,453,708,358,'2% 62%,27% 0,84% 0,100% 52%,96% 100%,0 94%']],
  ['vietnam','越南','會安',[576,261,785,858,694,'21% 0,100% 0,100% 33%,58% 100%,0 100%,24% 35%'],[100,664,386,1593,284,'29% 0,100% 0,100% 32%,60% 100%,0 100%,25% 30%']],
  ['korea','韓國','首爾北村',[693,245,1008,861,859,'26% 27%,39% 0,66% 0,80% 31%,100% 100%,0 100%'],[270,656,683,1596,474,'20% 22%,37% 0,65% 0,77% 21%,100% 100%,0 100%']],
  ['japan','日本','京都',[905,224,1141,851,1028,'0 16%,34% 0,74% 0,100% 36%,91% 100%,43% 100%,10% 28%'],[395,461,690,910,573,'0 29%,41% 0,83% 0,100% 29%,100% 57%,66% 100%,40% 46%,13% 50%']],
  ['ski','滑雪','北海道',[1087,227,1294,849,1163,'0 14%,19% 0,58% 0,100% 20%,90% 100%,10% 100%,23% 47%'],[627,451,940,868,716,'10% 3%,46% 0,100% 35%,100% 100%,52% 100%,19% 60%,0 59%']],
  ['thailand','泰國','清邁',[1242,215,1558,851,1359,'0 28%,15% 0,100% 0,100% 34%,57% 38%,52% 100%,6% 100%,12% 50%'],[538,690,861,1537,664,'0 17%,20% 0,65% 0,100% 21%,100% 100%,45% 100%']]
 ];
 const people=new Map();
 let selected='japan',current,ignoreHoverUntil=0;
 const clear=()=>!document.querySelector('dialog[open],.mast.open');
 const compactCoords=(el,[x,y,r,b,pin,shape],mobile)=>{
   const w=mobile?941:1794,h=mobile?1672:877,p=mobile?'--m':'--';
   for(const [name,value] of Object.entries({x:x/w,y:y/h,w:(r-x)/w,h:(b-y)/h,pin:pin/w,tip:y/h}))
     el.style.setProperty(p+name,100*value+'%');
   el.style.setProperty(p+'shape','polygon('+shape+')');
 };
 function select(id){
   if(!people.has(id))return;
   selected=id;
   for(const [who,person] of people){
     const chosen=who===id;
     person.label.classList.toggle('picked',chosen);
     person.tag.classList.toggle('picked',chosen);
     person.tag.setAttribute('aria-pressed',String(chosen));
   }
   // Decode first. Keep the last scene behind the incoming one during the dissolve.
   const scene=people.get(id).img;
   if(!scene.hasAttribute('src')||(scene.complete&&!scene.naturalWidth))scene.src=destinations[id];
   if(through.lastElementChild!==scene){
     const reveal=()=>{
       if(selected!==id||!scene.naturalWidth||through.lastElementChild===scene)return;
       const below=through.lastElementChild;
       if(below)below.classList.remove('enter53');
       scene.classList.add('visible');
       if(below&&!reduced.matches)scene.classList.add('enter53');
       through.append(scene);
       for(const el of [...through.children])if(el!==below&&el!==scene)el.remove();
     };
     if(scene.complete)reveal();
     else scene.decode().then(reveal,()=>{if(scene.complete)reveal();else scene.addEventListener('load',reveal,{once:true})});
   }
   arch.setAttribute('aria-label','從拱門走進'+people.get(id).name);
 }
 function visit(id,key){select(id);onVisit(id,key)}
 for(const [id,name,spot,wide,tall] of cast){
   const btn=document.createElement('button'),tag=document.createElement('button'),label=document.createElement('span');
   label.className='badge41';label.setAttribute('aria-hidden','true');
   label.innerHTML='<span class="name41">'+name+'</span><span class="beacon41"></span>';
   for(const el of [btn,label]){compactCoords(el,wide,false);compactCoords(el,tall,true)}
   btn.setAttribute('aria-label','點選'+name+'旅人，走進'+spot);
   tag.textContent=name;
   const img=new Image();img.alt='';img.decoding='async';
   people.set(id,{name,spot,btn,tag,img,label});
   for(const b of [btn,tag]){
     b.type='button';b.dataset.person=id;
     b.onpointerenter=b.onpointermove=e=>{
       if(e.pointerType==='mouse'&&scrollY<=1&&performance.now()>ignoreHoverUntil&&selected!==id)select(id);
     };
     b.onfocus=()=>{if(b.matches(':focus-visible')){select(id);label.classList.add('key-focus')}};
     b.onblur=()=>label.classList.remove('key-focus');
     b.onclick=e=>visit(id,!e.detail);
   }
   pins.append(btn,label);strip.append(tag);
 }
 // Keep the country controls in visual and keyboard order.
 strip.insertBefore(people.get('japan').tag,people.get('korea').tag);
 const query=new URLSearchParams(location.search);
 select(people.has(query.get('host'))?query.get('host'):'japan');
 arch.onclick=e=>visit(selected,!e.detail);
 arrival.querySelector('.back-to-hall').onclick=e=>onBack(!e.detail);
 for(const link of arrival.querySelectorAll('.walk-on'))link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();if(!flight)onGuide(!e.detail);
 };

 function sync(id){
   arrival.hidden=!id;
   if(!id)return;
   select(id);
   const next=art.get(id);
   if(current!==next){
     if(current)current.hidden=true;
     current=next;current.hidden=false;
     current.querySelector('img').loading='eager';
   }
 }
 // Each shot is tied to the distance between two actual scroll positions.
 // The same layers run backwards on the way up. Nothing stays pinned in the itinerary.
 const menu=arrival.querySelector('.arrival-menu'),bar=routes.querySelector('.guide-bar');
 const doorTime=780, guideTime=690;
 let flight=0,tracks=[],swipe,sign=0,lastPulse=-Infinity,restingUntil=0;
 function idle(resetGesture=true){
   cancelAnimationFrame(flight);flight=0;
   for(const track of tracks)track.cancel();
   tracks=[];
   arrival.classList.remove('crossing');
   bar.classList.remove('turning-page');
   delete bar.dataset.edge;
   bar.style.removeProperty('--paper-rise');
   ignoreHoverUntil=performance.now()+240;
   if(resetGesture)sign=0;
 }
 function layer(el,keys,start=0,end=1){
   const track=el.animate(keys,{duration:1000*(end-start),delay:1000*start,fill:'both'});
   track.pause();tracks.push(track);
 }
 function doorway(height){
   const rect=arch.getBoundingClientRect(),top=rect.top+scrollY;
   const cx=rect.left+rect.width/2,cy=top+rect.height*.43;
   const centre=cx+'px '+cy+'px';
   const pan=Math.max(0,Math.min(height*.25,height*.44-cy));
   const lip=header.offsetHeight;
   // Keep the vanishing point inside the arch. Let the wall and foreground
   // pass out of frame before the visitor steps into the new street.
   function camera(offset,scale){
     const dx=(stage.offsetWidth*.5-cx)*Math.min(1,offset*2);
     const dy=height*offset+(pan+lip)*Math.min(1,offset*2)-Math.min(lip,height*offset);
     return {offset,transformOrigin:centre,transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'};
   }
   layer(stage,[camera(0,1),camera(.08,1.27),camera(.33,2.7),camera(.56,4.35),camera(1,4.35)]);
   layer(find('.ticket41'),[{opacity:1},{opacity:0}],0,.17);
   layer(find('.badge41.picked'),[{opacity:1},{opacity:0}],0,.055);
   layer(arrival,[{transform:'translateY(-'+height+'px)'},{transform:'translateY(0)'}]);
   arrival.classList.add('crossing');
   layer(arrival,[{maskPosition:'0% 100%'},{maskPosition:'0% 0%'}],.13,.53);
   layer(current.querySelector('.view-plate'),[{transform:'scale(1.16)'},{transform:'scale(1)'}]);
   layer(current.querySelector('.city-type'),[{opacity:0,translate:'0 13%'},{}],.29,.85);
   layer(current.querySelector('.guide-figure'),[{opacity:0,translate:'8% 2%',scale:'.93'},{}],.42,.82);
   const motif=current.querySelector('.vista-sky');
   if(motif)layer(motif,[{opacity:0,translate:'0 -12%'},{}],.52,.96);
   layer(current.querySelector('.arrival-copy'),[{opacity:0,translate:'0 34px'},{}],.54,.98);
   layer(menu,[{opacity:0},{opacity:1}],.73,1);
 }
 function descend(distance){
   // The landscape travels less than the portrait. Text clears the paper first.
   const part=s=>current.querySelector(s);
   layer(part('.arrival-view'),[{translate:'0 0'},{translate:'0 '+distance*.78+'px'}]);
   layer(part('.city-type'),[{}, {translate:'0 -32%',opacity:0}],0,.76);
   layer(part('.guide-figure'),[{scale:1,translate:'0 0'},{scale:.78,translate:'0 -23%'}],0,.76);
   layer(part('.guide-figure'),[{opacity:1},{opacity:0}],.48,.72);
   layer(part('.arrival-copy'),[{}, {opacity:0,translate:'0 -45px'}],0,.38);
   layer(menu,[{opacity:1},{opacity:0}],0,.17);
   bar.dataset.edge=current.dataset.opening;
   bar.classList.add('turning-page');
   layer(bar.firstElementChild,[{opacity:0},{opacity:1}],.23,.69);
   if(current.dataset.opening==='ski'){
     const spread=routes.querySelector('.winter53 .snowcover53');
     layer(spread.querySelector('.summit53'),[{scale:1.075},{scale:1}],.09,.99);
     layer(spread.querySelector('.name53'),[{opacity:0},{opacity:.85}],.32,.91);
     layer(spread.querySelector('.snowdeck53'),[{translate:'0 22px',opacity:.15},{}],.16,.8);
   }else if(current.dataset.opening==='korea'){
     const mural=routes.querySelector('.korea-mural');
     layer(mural.querySelector('.guide-deck'),[{translate:'0 24px',opacity:0},{}],.1,.58);
     mural.querySelectorAll('.korea-route-option').forEach((option,i)=>{
       layer(option,[{opacity:.08,translate:'0 50px'},{}],.27+i*.079,.80+i*.079);
     });
   }else{
     const intro=routes.querySelector('.guide-'+current.dataset.opening+' .ink-intro');
     if(!intro)return;
     const path=window.inkJourneys?.[current.dataset.opening];
     if(!path)return;
     // The skyline leads the same gesture in either direction.
     layer(part('.vista-sky'),[{}, {translate:path.exit,opacity:0}],.05,.72);
     layer(intro.querySelector('.ink-intro-copy'),[{translate:'0 30px',opacity:.2},{}],.11,.6);
     layer(intro.querySelector('.vista-window img'),[path.from,path.end],.16,.94);
     layer(intro.querySelector('.margin-art:not(.horizon)'),[{opacity:0,translate:path.entry},{}],.25,.88);
     layer(intro.querySelector('.ink-cover-sketch'),[{translate:'0 26px',opacity:0,rotate:'-9deg'},{}],.48,.96);
   }
 }
 function paint(){
   const atDoor=scrollY<stage.offsetHeight-1;
   header.style.visibility=atDoor?'visible':'hidden';
   header.style.transform='translateY(-'+Math.min(header.offsetHeight,Math.max(0,scrollY))+'px)';
   stage.inert=!atDoor||!!flight;
   arrival.inert=arrival.hidden||!!flight||scrollY<stage.offsetHeight-2||scrollY>=atlas.offsetHeight-1;
   routes.inert=!!flight||scrollY+innerHeight<=atlas.offsetHeight+1;
 }
 function settle(dir){
   sign=dir;lastPulse=performance.now();restingUntil=lastPulse+(reduced.matches?145:210);
 }
 function glide(from,to,duration,prepare,done){
   const start=scrollY,low=Math.min(from,to),distance=Math.abs(to-from);
   const run=!reduced.matches&&arrival.animate&&duration&&distance&&Math.abs(to-start)>2;
   const finish=()=>{
     idle(false);
     const target=to===0?0:prepare===descend&&to>from?atlas.offsetHeight:stage.offsetHeight;
     window.scrollTo({top:target,behavior:'instant'});paint();done?.();
   };
   if(!run){finish();return}
   prepare(distance);
   const began=performance.now();
   const tick=now=>{
     if(reduced.matches||now-began>=duration){finish();return}
     const t=Math.max(0,(now-began)/duration),ease=.5-.5*Math.cos(Math.PI*t);
     const y=Math.round(start+(to-start)*ease);
     const p=Math.max(0,Math.min(1,(y-low)/distance));
     for(const track of tracks)track.currentTime=p*1000;
     if(prepare===descend)bar.style.setProperty('--paper-rise',Math.min(1,p*7));
     window.scrollTo({top:y,behavior:'instant'});
     flight=requestAnimationFrame(tick);
   };
   tick(began);paint();
 }
 function show(key,animateIn,samePlace){
   idle();
   const door=stage.offsetHeight,end=atlas.offsetHeight;
   const focus=()=>{if(key)current.querySelector('h2').focus({preventScroll:true})};
   if(animateIn&&scrollY<door-2){
     glide(0,door,doorTime,doorway,focus);settle(1);
   }else if(animateIn&&samePlace&&scrollY>door+2&&scrollY<=end+2){
     glide(end,door,610,descend,focus);settle(-1);
   }else{
     window.scrollTo({top:door,behavior:'instant'});paint();focus();
     if(animateIn&&!reduced.matches&&current.animate){
       tracks.push(current.animate([{opacity:.58},{opacity:1}],{duration:450,easing:'ease-out'}));
     }
   }
 }
 function returnToHall(animateOut,done){
   idle();
   const door=stage.offsetHeight;
   glide(door,0,animateOut&&scrollY<=door+2?650:0,doorway,done);
   if(animateOut)settle(-1);
 }
 function continueToGuide(key){
   idle();
   glide(stage.offsetHeight,atlas.offsetHeight,guideTime,descend,()=>{
     if(key)routes.querySelector('[data-guide]:not([hidden]) h2')?.focus({preventScroll:true});
   });
   settle(1);
 }

 // Drain only the current gesture. Wheel inertia cannot carry over to the next stop.
 function step(dy,key=false){
   const y=scrollY,door=stage.offsetHeight,end=atlas.offsetHeight;
   if(y<2)return dy>0?()=>visit(selected,key):null;
   if(arrival.hidden)return null;
   if(y<door-2)return dy>0?()=>onVisit(current.dataset.opening,key):()=>onBack(key);
   if(y<=door+2)return dy>0?()=>onGuide(key):()=>onBack(key);
   if(y<end-2&&dy>0)return ()=>onGuide(key);
   if(y<=end+2&&dy<0)return ()=>onVisit(current.dataset.opening,key);
   return null;
 }
 window.addEventListener('wheel',e=>{
   if(e.defaultPrevented||!clear()||e.ctrlKey||e.metaKey||e.shiftKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
   const now=performance.now(),dir=Math.sign(e.deltaY);
   const rebound=sign&&dir!==sign&&Math.abs(e.deltaY)<5&&now-lastPulse<90;
   if(flight||rebound||(dir===sign&&(now<restingUntil||now-lastPulse<105))){
     if(e.cancelable)e.preventDefault();
     lastPulse=now;return;
   }
   sign=0;
   const run=step(dir);
   if(!run||!e.cancelable)return;
   e.preventDefault();
   run();
 },{passive:false});
 window.addEventListener('touchstart',e=>{
   const t=e.touches[0];sign=0;
   if(flight){swipe={done:true};return}
   swipe=clear()&&e.touches.length===1?{x:t.clientX,y:t.clientY,up:step(1),down:step(-1)}:null;
 },{passive:true});
 window.addEventListener('touchmove',e=>{
   if(!swipe||e.touches.length!==1||!clear()){swipe=null;return}
   if(swipe.done){if(e.cancelable)e.preventDefault();return}
   const dx=e.touches[0].clientX-swipe.x,dy=swipe.y-e.touches[0].clientY;
   if(Math.abs(dx)>Math.abs(dy)){if(Math.abs(dx)>8)swipe=null;return}
   const run=dy>0?swipe.up:swipe.down;
   if(!run)return;
   if(e.cancelable)e.preventDefault();
   if(Math.abs(dy)>13){swipe.done=true;run()}
 },{passive:false});
 for(const ev of ['touchend','touchcancel'])window.addEventListener(ev,()=>{swipe=null},{passive:true});
 window.addEventListener('keydown',e=>{
   if(!clear()||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
   if(flight&&[' ','ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Tab'].includes(e.key)){e.preventDefault();return}
   if(e.key==='Escape'&&!arrival.inert){e.preventDefault();onBack(true);return}
   if(e.key===' '&&e.target.closest('button,a'))return;
   const dir=['PageDown','ArrowDown',' '].includes(e.key)&&!e.shiftKey?1:['PageUp','ArrowUp',' '].includes(e.key)?-1:0;
   if(!dir)return;
   const run=step(dir,true);
   if(run){e.preventDefault();if(!e.repeat)run()}
 });
 function move(step){
   const ids=[...strip.children].map(t=>t.dataset.person),at=ids.indexOf(selected);
   select(ids[(at+step+ids.length)%ids.length]);
   if(hall.contains(document.activeElement))people.get(selected).tag.focus({preventScroll:true});
 }
 return {paint,idle,move,sync,show,returnToHall,continueToGuide,
   selected:()=>selected,focus:()=>people.get(selected).btn.focus({preventScroll:true}),
   place:()=>[people.get(selected).name,people.get(selected).spot].join('・')};
};
