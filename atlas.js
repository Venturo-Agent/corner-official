'use strict';
(()=>{
 const one=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
 const atlas=one('#atlas'),stage=one('.stage'),hall=one('.hall'),gate=one('.threshold-view');
 const museum=window.cornerMuseum;
 let entry=null;
 const actors=all('.host'),scenes=all('.beyond'),plots=all('.visit-story article');
 const rows=all('[data-world]'),deck=one('#destinations');
 const header=one('.mast'),routes=one('#classics');
 const touch=matchMedia('(max-aspect-ratio: 21/20)'),still=matchMedia('(prefers-reduced-motion: reduce)');
 const nav=one('.stage-controls'),visit=one('.visit'),door=one('.door-hit'),cast=one('.cast');
 const vapour=one('.vapour'),rise=one('.ascent'),sky=one('.sky'),g=window.gsap;
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ramp=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 
 const move=(el,x,y,s=1)=>el.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) scale('+s.toFixed(5)+')';
 const W=actors.length,dict=id=>actors.findIndex(b=>b.dataset.id===id),mod=n=>(n%W+W)%W;
 let chosen=0,progress=0,inside=false,geometry,frame,travelling,timer,early=null,drag,preview=-1,hot=-1;
 let indices=[],lastPaint=-1,hoverBlock=0;
 const normal=()=>!still.matches&&!!g;
 const shot=(i)=>scenes[i].dataset.id;
 actors.forEach((b,i)=>{
   const layer=document.createElement('div');
   layer.className='world-layer';
   scenes[i].before(layer);
   layer.append(scenes[i]);
   if(i===0)return;
   const person=one('.model',b).cloneNode();
   person.classList.add('guest');
   scenes[i].append(person);
 });
 function prime(v){
   if(v.getAttribute('src')||!normal())return;
   v.muted=true;v.preload='auto';v.src=v.dataset.film;
   v.addEventListener('loadeddata',()=>paint(true));
   v.addEventListener('seeked',()=>{if(v===rise)v.style.opacity=normal()&&progress>.51?1:0;
     if(Math.abs((v.targetTime||0)-v.currentTime)>.029)seek(v,v.targetFraction||0);});
   v.addEventListener('error',()=>{v.style.visibility='hidden'});
 }
 function prepare(){
   if(museum||entry)return;
   prime(chosen===0?rise:vapour);
 }
 function seek(v,t) {
   if(!normal())return;
   const at=clamp(t)*(v===rise?45/24:3);
   v.targetFraction=t;
   v.targetTime=at;
   if(v.readyState<1||v.seeking)return;
   if(Math.abs(v.currentTime-at)>.018)try{v.currentTime=at}catch{}
 }
 // The two art-directed frames have different openings. Track the inside lip, not the outside arch.
 function measure(){
   if(entry){
     geometry={w:innerWidth,h:innerHeight,dist:Math.max(1,atlas.offsetHeight-stage.offsetHeight)};
     paint(true);return;
   }
   if(museum){
     geometry={w:innerWidth,h:innerHeight,dist:museum.distance};
     paint(true);return;
   }
   const w=stage.clientWidth,h=stage.clientHeight,top=hall.offsetTop,wall=h-top,narrow=touch.matches;
   const [l,r,t,b]=narrow?[.337,.662,.382,.670]:[.413,.583,.276,.744];
   const cx=w*(l+r)/2,cy=top+wall*(t+b)/2,gw=w*(r-l),gh=wall*(b-t);
   const dist=atlas.offsetHeight-h;
   const filmWidth=Math.max(w,h*16/9);
   scenes[0].style.setProperty('--film-width',filmWidth+'px');
   geometry={w,h,filmWidth,top,wall,cx,cy,gw,gh,narrow,dist,zoom:Math.max(w/gw,h/gh)*1.12};
   hall.style.transformOrigin=(cx+'px '+(cy-top)+'px');
   const bounds={top:(cy-gh/2)+'px',left:(cx-gw/2)+'px',width:gw+'px',height:gh+'px'};
   Object.assign(door.style,bounds);
   layout(false);paint(true);
 }
 const left=[8,4,5,1,7],right=[6,3,9,2,10,11];
 function layout(animate){
   if(museum||entry)return;
   const {w,h,narrow,top,wall}=geometry;
   let positions=[];
   if(narrow){
     positions=[
      [mod(chosen-2),.082,.766,.344],[mod(chosen-1),.246,.697,.275],
      [mod(chosen+1),.757,.697,.281],[mod(chosen+2),.929,.761,.351]];
   }else{
     const L=left.map(i=>i===chosen?0:i),R=right.map(i=>i===chosen?0:i);
     const x1=[.057,.136,.213,.290,.363], x2=[.622,.682,.748,.813,.885,.953];
     const H1=[.428,.323,.394,.306,.351],H2=[.301,.355,.293,.36,.31,.399];
     const y1=[.854,.780,.837,.77,.807],y2=[.766,.811,.773,.82,.778,.85];
     L.forEach((v,i)=>positions.push([v,x1[i],y1[i],H1[i]]));
     R.forEach((v,i)=>positions.push([v,x2[i],y2[i],H2[i]]));
   }
   indices=[];
   actors.forEach((el,i)=>{
     const pos=positions.find(s=>s[0]===i),past=el.hidden;
     if(!pos){el.hidden=true;return}
     const [,fx,fy,ratio]=pos,r=el.firstElementChild.classList.contains('sheet-2')?.5:.375;
     const ph=Math.min(wall*ratio,w*(narrow?.395:.202)),pw=ph*r;
     const x=fx*w,y=(top+wall*fy);
     el.hidden=false;
     el.style.setProperty('--wide',pw+'px');
     el.style.setProperty('--high',ph+'px');
     el.style.zIndex=Math.round(fy*100);
     el.style.left=(x-pw/2)+'px';el.style.top=(y-ph)+'px';
     indices.push({i,x,y,pw,ph,el});
     if(animate&&normal()&&past){
       g.fromTo(one('.model',el),{opacity:0,x:narrow?(x<w*.5?-9:9):0},{opacity:1,x:0,duration:.41,ease:'power2.out',overwrite:true});
     }
   });
 }
 function paint(force=false){
   if(entry){
     progress=lastPaint=clamp(scrollY/Math.max(1,atlas.offsetHeight));
     entry.paint();return;
   }
   if(museum){
     progress=clamp(scrollY/museum.distance);
     lastPaint=progress;
     return;
   }
   const {w,h,cx,cy,gw,gh,narrow,zoom,dist}=geometry;
   const raw=scrollY/dist,previous=lastPaint;
   progress=clamp(raw);
   if(!force&&lastPaint===progress)return;
   lastPaint=progress;
   const p=progress,slow=normal(),s=slow?ramp(p,.006,.34):+(p>=.25);
   const z=Math.pow(zoom,s),tx=(w/2-cx)*s,ty=(h/2-cy)*s;
   const x=cx+tx,y=cy+ty,rx=gw*z/2,ry=gh*z/2;
   const opening=slow?ramp(p,.22,.35):s,flight=slow?clamp((p-.51)/.333):0;
   const indoors=p>=(slow?.298:.25)&&p<(slow?.566:.78);
   if(!local&&autoScope&&previous<.29&&p>=.29&&p<1)scope(true);
   if(sweep&&(!indoors||p>.527))stopSweep();
   if(p<.04&&previous>.04){
     autoScope=true;
     if(local)scope(false);
   }
   if(p>.01&&hot!==-1){hot=-1;clearPeek()}
   header.style.transform='translateY('+Math.max(-geometry.top-1,ty+(cy-geometry.top)*(1-z))+'px)';
   header.style.visibility=p>.17?'hidden':'visible';
   hall.style.visibility=s>=1?'hidden':'visible';
   if(s<1)move(hall,tx,ty,z);
   // Centre the camera on the arch. The nearer people leave frame faster than the back wall.
   for(const item of indices){
     const {i,el,x:ex,y:ey}=item;
     const close=1+(ey/h-.72)*2.3;
     const dolly=Math.pow(z,Math.max(1.02,close));
     if(dolly>3.9){el.style.visibility='hidden';continue;}
     el.style.visibility='visible';
     const pop=hot===i&&p<.015?1.035:1;
     move(el,tx+(ex-cx)*(dolly-1),ty+(ey-cy)*(dolly-1),dolly*pop);
   }
   const round=rx*(1-opening),rdy=gh*(narrow?.319:.322)*z*(1-opening);
   gate.style.clipPath=s>.999?'none':'inset('+[y-ry,w-x-rx,h-y-ry,x-rx].map(a=>a.toFixed(2)+'px').join(' ')+' round '+round+'px '+round+'px 0 0 / '+rdy+'px '+rdy+'px 0 0)';
   const aperture=ry*2/h;
   const parallax=chosen===0?1:1+.10*flight;
   const viewScale=Math.min(1,aperture*1.014)*parallax;
   const sideRoom=chosen===0?0:Math.max(0,Math.min(1,rx*2/w)/viewScale-1);
   scenes[chosen].style.insetInline=(-sideRoom*50)+'%';
   const offset=(1-s)*(1-ramp(aperture,.72,1));
   const pan=chosen===0?.141*viewScale*((geometry.filmWidth-w)*(1-ramp(flight,.12,.57))+w*(1-ramp(s,.24,.84))):0;
   move(scenes[chosen],(cx-w*.5)*offset-pan,(cy-h*.5)*offset-2.5*h/100*(chosen!==0?flight:0),viewScale);
   const guest=one('.guest',scenes[chosen]);
   if(guest){
      const pos=ramp(p,.08,.365);
      move(guest,w*pos*(narrow?.146:.216),h*pos*(narrow?.227:.20),1+pos*(narrow?.43:.47));
      guest.style.opacity=1-ramp(flight,0,.72);
   }
   nav.style.opacity=1-ramp(p,0,.082);
   const inHall=p<.19;
   cast.inert=!inHall;nav.inert=!inHall;door.disabled=!inHall;
   if(visit.inert===indoors)visit.inert=!indoors;
   inside=indoors;
   visit.style.opacity=slow?ramp(p,.282,.365)*(1-ramp(p,.494,.568)):+indoors;
   if(slow&&p>.035&&p<.965)prepare();
   if(chosen===0&&slow){
     rise.style.objectPosition='50% '+(15+35*ramp(flight,.05,.65))+'%';
     seek(rise,flight);
   }
   if(slow&&chosen!==0)seek(vapour,clamp((p-.567)/.314));
   vapour.style.opacity=slow&&chosen!==0?ramp(p,.55,.631)*(1-ramp(p,.796,.947)):0;
   sky.style.opacity=slow?ramp(p,.718,.951):+(p>=.77);
   const landing=slow?ramp(p,.777,.979):+(p>=.77);
   routes.style.opacity=landing;
   routes.inert=landing<.52;
   if(!slow||!flight)rise.style.opacity=0;
 }
 function scroll(){
   if(frame)return;
   frame=requestAnimationFrame(()=>{frame=null;paint();paintGuide()});
 }
 function stop(){
   travelling?.kill();travelling=null;
   clearTimeout(timer);clearTimeout(early);early=null;
 }
 function travel(to,after){
   stop();
   const target=Math.round(typeof to==='number'?geometry.dist*to:one(to).getBoundingClientRect().top+scrollY);
   const finish=()=>{travelling=null;window.scrollTo({top:target,behavior:'instant'});paint(true);after?.()};
   if(!normal()||Math.abs(scrollY-target)<2){finish();return}
   const state={y:scrollY};
   // Give the flight two seconds of an automatic journey. Manual scrolling remains unbounded.
   const flight=to==='#classics'&&chosen===0;
   const duration=to===0?1.39:typeof to==='number'?1.68:flight?3.10:2.05;
   travelling=g.to(state,{y:target,duration,ease:flight?'none':'sine.inOut',onUpdate:()=>{
     window.scrollTo({top:Math.round(state.y),behavior:'instant'});paint();
   },onComplete:finish});
 }
 function choose(i,animated=true){
   i=mod(i);clearPeek();
   if(i===chosen&&lastPaint!==-1)return;
   chosen=i;
   const name=actors[i].dataset.label;
   actors.forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
   plots.forEach((el,k)=>el.hidden=k!==i);
   rows.forEach(el=>el.setAttribute('aria-pressed',el.dataset.world===shot(i)));
   label(i);
   door.setAttribute('aria-label','走進'+name);
   scenes.forEach((el,k)=>{
     if(i===k){
       el.hidden=false;
       if(animated&&normal())g.fromTo(el,{opacity:0},{opacity:1,ease:'sine.inOut',duration:.44,overwrite:true});
       else {g?.killTweensOf(el);el.style.opacity=1}
     }else if(!el.hidden){
       if(animated&&normal())g.to(el,{opacity:0,duration:.42,overwrite:true,onComplete:()=>{if(k!==chosen)el.hidden=true}});
       else el.hidden=true;
     }
   });
   hot=-1;
   layout(animated);paint(true);
   updateControls();
   if(local)scope(true);
 }
 const countryName=i=>actors[i].dataset.label;
 const guideBar=one('.guide-bar',routes),guideCountry=one('.guide-country span',guideBar);
 const placesLink=one('.guide-places-link',guideBar),planLink=one('.guide-plan-link',guideBar);
 const krNav=all('[data-busan-open]',guideBar);
 const volumes=all('.korea-plan-sheet',routes).map(panel=>{
   const key=panel.id.replace('plan-sheet-','');
   const prepare=()=>{
     stop();stopSweep();
     if(!local||shot(chosen)!=='korea'){choose(dict('korea'),false);scope(true)}
     if(panel.hidden){
       const radio=one('.korea-route-option--'+key+' input');
       radio.checked=true;radio.onchange();
     }
   };
   return {key,panel,prepare,...window.mountDaybook(panel,{prepare,paint:()=>{paint(true);paintGuide()},state:{world:'korea',section:'day'}})};
 });
 const activeVolume=()=>volumes.find(v=>!v.panel.hidden);
 function koreaGuideMenu(){
   const active=local&&shot(chosen)==='korea';
   const book=activeVolume();
   krNav.forEach((button,i)=>{
     button.hidden=!active;
     if(!i)one('span',button).textContent=['','一日','二日','三日','四日','五日'][book.panel.querySelectorAll('.busan-day').length];
   });
   volumes.forEach(v=>{
     const visible=active&&book===v;
     if(!visible){v.releaseDay();v.bindAlbum(false)}
     else if(progress>.7)v.bindAlbum(true);
   });
 }
 all('[data-busan-open]').forEach(trigger=>trigger.onclick=()=>{
   const panel=document.getElementById(trigger.dataset.busanOpen.replace('busan',activeVolume().key));
   panel.showModal();panel.scrollTop=0;
 });
 all('[data-busan-ask]').forEach(trigger=>trigger.onclick=()=>{
   trigger.closest('dialog')?.close();
   one('[data-guide-consult]',activeVolume().panel).click();
 });
 const classicWrap=one('.classic-wrap',routes),guides=all('[data-guide]',routes);
 let local=false,chooseFromRoutes=false,sweep=null,refreshFrame=0;
 let routeKey='winter',autoScope=!location.hash||location.hash==='#top';
 const tripKeys=i=>all('.visit-trips a',plots[i]).map(a=>a.getAttribute('href').split('.')[0]);

 function showPortraitImmediately(i,key,record){
   stop();stopSweep();
   choose(i,false);
   if(!local)scope(true);
   if(record)remember('world');
   window.scrollTo({top:Math.round(.407*geometry.dist),behavior:'instant'});
   paint(true);
   if(key)one('.exit').focus({preventScroll:true});
 }
 function updateControls(){
   for(const [step,dir] of [['.prev',-1],['.next-place',1]]){
     const i=mod(chosen+dir),btn=one(step,visit),name=countryName(i);
     one('.neighbour-label',btn).textContent=name;
     one('.neighbour',btn).style.backgroundImage='url("'+one('img',scenes[i]).getAttribute('src')+'")';
     btn.setAttribute('aria-label','切換到'+name);
   }
   one('.ascend span').textContent='探索'+countryName(chosen);
   one('.ascend').href='#destination-'+shot(chosen);
 }
 function refreshRoutes(){
   if(!window.ScrollTrigger||refreshFrame)return;
   refreshFrame=requestAnimationFrame(()=>{
     refreshFrame=0;
     window.ScrollTrigger.refresh();
   });
 }
 function showPanel(key,animate){
   routeKey=key;
   const view=local?guides[chosen]:classicWrap;
   all('[data-trip],[data-classic]',view).forEach(button=>{
     button.setAttribute('aria-pressed',key===(button.dataset.trip||button.dataset.classic));
   });
   all('[data-route-panel]',view).forEach(panel=>panel.hidden=panel.dataset.routePanel!==key);
   const panel=one('[data-route-panel]:not([hidden])',view);
   if(panel&&normal()&&animate){
     const photo=one('.scape',panel),words=one('.schedule',panel);
     g.fromTo(photo,{clipPath:'inset(0 8% 0 0)'},{clipPath:'inset(0% 0% 0% 0%)',duration:.55,ease:'power2.out',overwrite:true,clearProps:'clipPath'});
     g.fromTo(words,{opacity:.24,y:10},{opacity:1,y:0,duration:.42,ease:'power2.out',overwrite:true,clearProps:'opacity,transform'});
   }
   refreshRoutes();
 }

 function scope(here,animate=false,requested){
   local=here;
   entry?.sync(here?shot(chosen):null);
   routes.classList.toggle('reading-guide',here);
   document.body.classList.toggle('destination-reading',here);
   guideBar.hidden=!here;
   classicWrap.hidden=here;
   guides.forEach((guide,i)=>guide.hidden=!here||i!==chosen);
   if(!here){
     koreaGuideMenu();
     routes.setAttribute('aria-label','經典路線');
     showPanel(requested||'winter',animate);
     return;
   }
   const id=shot(chosen),name=countryName(chosen),trips=tripKeys(chosen);
   routes.setAttribute('aria-label',name+'旅遊指南');
   guideCountry.textContent=name;
   guideCountry.parentElement.setAttribute('aria-label','目的地，目前為'+name);
   placesLink.hidden=id==='korea';
   placesLink.textContent=['japan','thailand'].includes(id)?'各地區':'旅行亮點';
   placesLink.href='#places-'+id;
   planLink.href='#plan-'+id;
   planLink.textContent=id==='korea'?'選路線':'每日行程';
   koreaGuideMenu();
   showPanel(trips.includes(requested)?requested:trips[0]||null,false);
   if(animate&&normal()){
     g.fromTo(one('.guide-intro',guides[chosen]),{opacity:.55},{opacity:1,duration:.48,ease:'sine.out',overwrite:true,clearProps:'opacity'});
   }
   paintGuide();
 }

 function remember(section,replace=false){
   if(location.protocol==='file:')return;
   const state={world:shot(chosen),panel:routeKey,section};
   const url=new URL(location.href);
   if(section==='top')url.hash='';
   else if(section==='classics')url.hash='classics';
   else url.hash=section+'-'+shot(chosen);
   history[replace||url.href===location.href?'replaceState':'pushState'](state,'',url);
 }

 function paintGuide(){
   if(!local||progress<.7)return;
   const guide=guides[chosen];
   if(shot(chosen)==='korea'){const book=activeVolume();if(normal())book.bindAlbum(true);book.dayTracker()}
   const cover=one('.guide-cover',guide),photo=cover.getBoundingClientRect();
   if(normal()&&photo.bottom>0&&photo.top<innerHeight){
     const shift=-Math.min(1,Math.max(0,-photo.top/photo.height))*Math.min(22,photo.height*.034);
     cover.style.setProperty('--guide-shift',shift.toFixed(2)+'px');
   }
   const places=one('#places-'+shot(chosen),guide).getBoundingClientRect();
   const plan=one('.guide-plan',guide).getBoundingClientRect();
   const line=guideBar.offsetHeight+36;
   if(places.top<=line&&plan.top>line)placesLink.setAttribute('aria-current','location');
   else placesLink.removeAttribute('aria-current');
   if(plan.top<=line)planLink.setAttribute('aria-current','location');
   else planLink.removeAttribute('aria-current');
 }
 function stopSweep(){
   if(!sweep)return;
   const {oldLayer,newLayer,before,after,tween,oldArticle}=sweep;
   sweep=null;
   tween?.kill();
   for(const layer of [oldLayer,newLayer])layer.removeAttribute('style');
   if(before!==scenes[chosen])before.hidden=true;
   oldArticle.classList.remove('departed');
   oldArticle.inert=false;
   oldArticle.removeAttribute('style');
   oldArticle.hidden=oldArticle!==plots[chosen];
   after.removeAttribute('style');
   gate.classList.remove('changing');
   gate.style.removeProperty('--line');
 }
 // Exchange just the two views inside the same aperture. No scroll or movie rewind.
 function crossTo(i,dir){
   stop();stopSweep();clearPeek();
   if(chosen===i)return;
   const k=chosen,before=scenes[k],oldArticle=plots[k];
   const oldWidth=oldArticle.getBoundingClientRect().width;
   const oldLayer=before.parentElement,newLayer=scenes[i].parentElement;
   choose(i,false);
   prepare();
   if(!normal()||progress<.29||progress>.55)return;
   const after=plots[i];
   before.hidden=false;
   oldArticle.hidden=false;oldArticle.inert=true;
   oldArticle.classList.add('departed');
   oldArticle.style.width=oldWidth+'px';
   const edge=dir===1?'right':'left';
   oldLayer.style.zIndex='1';newLayer.style.zIndex='2';
   newLayer.style.maskImage='linear-gradient(to '+edge+',transparent 0%,transparent 48.5%,black 51.5%,black 100%)';
   newLayer.style.maskSize='240% 100%';
   newLayer.style.maskRepeat='no-repeat';
   const state={t:0};
   const change=sweep={oldLayer,newLayer,before,after,oldArticle};
   gate.classList.add('changing');
   function render(){
     const t=state.t,pass=ramp(t,.035,.91);
     const u=dir===1?pass:1-pass;
     newLayer.style.maskPosition=u*100+'% 50%';
     oldLayer.style.transform='translateX('+(-dir*36*pass)+'%) scale('+(1+.096*pass)+')';
     newLayer.style.transform='translateX('+(dir*36*(1-pass))+'%) scale('+(1+.096*(1-pass))+')';
     gate.style.setProperty('--line',(120-u*140)+'%');
     oldArticle.style.opacity=1-ramp(t,0,.27);
     oldArticle.style.transform='translateX('+(-dir*24*ramp(t,0,.34))+'px)';
     const intro=ramp(t,dir>0?.49:.31,.97);
     after.style.opacity=intro;
     after.style.transform='translateX('+(dir*21*(1-intro))+'px)';
   }
   render();
   change.tween=g.to(state,{t:1,duration:.93,ease:'none',onUpdate:render,onComplete:stopSweep});
 }
 function switchWorld(i,key=false,dir=0){
   i=mod(i);
   if(i===chosen)return;
   if(inside){
     crossTo(i,dir||((mod(i-chosen)<=W/2)?1:-1));
     remember('world');
     if(key&&document.activeElement===document.body)one('.world-jump').focus({preventScroll:true});
   }else if(progress<.22){
     stop();choose(i);autoScope=true;
   }
 }
 function pickFromGuide(i,key){
   if(entry){enter(i,key);return}
   if(museum&&shot(i)!=='korea'){
     location.href='/#destination-'+shot(i);
     return;
   }
   if(i!==chosen||!local){
     stopSweep();choose(i,false);
     scope(true,true);
     routes.scrollIntoView({block:'start',behavior:'instant'});
     remember('destination');
     paint(true);paintGuide();
   }
   if(key)(one('.guide-deck h2',guides[i])||one('.guide-country')).focus({preventScroll:true});
 }
 function enter(i=chosen,key=false,record=true){
   if(entry){
     const samePlace=chosen===i;
     stop();stopSweep();choose(i,false);
     if(!local)scope(true);
     if(record)remember('world');
     entry.show(key,record,samePlace);paint(true);
     return;
   }
   if(progress>.59){
     showPortraitImmediately(i,key,record);return;
   }
   stop();stopSweep();clearPeek();
   const changed=chosen!==i;
   if(changed)choose(i);
   autoScope=true;
   if(!local)scope(true);
   prepare();
   const go=()=>{
     if(record)remember('world');
     travel(.407,()=>{
       if(key)one('.exit').focus({preventScroll:true});
     });
   };
   if(changed&&normal())early=setTimeout(go,265);else go();
 }
 function goHome(key=false,record=true){
   if(entry){
     stop();
     if(record)remember('top',true);
     entry.returnToHall(local&&record,()=>{
       if(local)scope(false);
       paint(true);
       if(key)entry.focus();
     });
     return;
   }
   if(museum){
     if(record)remember('top',true);
     museum.go(0,key);return;
   }
   stop();stopSweep();
   const reading=progress>.62;
   if(record)remember('top',!reading);
   autoScope=true;
   if(reading){
     window.scrollTo({top:0,behavior:'instant'});
     scope(false);
     paint(true);
     if(key)one('.enter').focus({preventScroll:true});
     return;
   }
   travel(0,()=>{
     if(local)scope(false);
     hoverBlock=performance.now()+460;
     if(key)one('.enter').focus({preventScroll:true});
   });
 }
 all('[data-trip],[data-classic]').forEach(button=>{
   button.onclick=()=>{
     const key=button.dataset.trip||button.dataset.classic;
     if(key===routeKey)return;
     showPanel(key,true);
     if(local&&location.hash==='#plan-'+shot(chosen))remember('plan',true);
   };
 });

 function guideLink(event,section,choice){
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   if(!local)return;
   const guide=guides[chosen],target=one('#'+section+'-'+shot(chosen),guide);
   if(choice){
     const input=one('input[value="'+choice+'"]',target);
     input.checked=true;
     input.dispatchEvent(new Event('change',{bubbles:true}));
   }
   target.scrollIntoView({block:'start',behavior:normal()?'smooth':'instant'});
   remember(section);
   if(!event.detail){
     const heading=one('.korea-mural h2',target)||one('h3',target);
     heading?.focus({preventScroll:true});
   }
 }

 // Reveal the photograph once its caption and a sliver of the frame enter the viewport.
 if(window.IntersectionObserver){
   const artwork=new IntersectionObserver(entries=>{
     for(const {target,isIntersecting} of entries){
       if(!isIntersecting)continue;
       artwork.unobserve(target);
       if(!normal()||!local)continue;
       const photo=one('.guide-photo',target);
       g.fromTo(photo,{clipPath:'inset(3% 0 5% 0)',opacity:.68},{
         clipPath:'inset(0% 0% 0% 0%)',opacity:1,duration:.65,ease:'power2.out',clearProps:'clipPath,opacity'
       });
     }
   },{threshold:.17});
   all('.guide-feature:has(.guide-photo)',routes).forEach(el=>artwork.observe(el));
 }

 placesLink.onclick=e=>guideLink(e,'places');
 planLink.onclick=e=>guideLink(e,'plan');
 one('.guide-home').onclick=e=>{
   if(e.metaKey||e.ctrlKey)return;
   e.preventDefault();
   goHome(!e.detail);
 };
 one('.to-top').onclick=e=>{
   if(e.metaKey||e.ctrlKey)return;
   e.preventDefault();
   if(local){
     routes.scrollIntoView({block:'start',behavior:normal()?'smooth':'instant'});
     remember('destination');
   }else goHome(!e.detail);
 };
 guides.forEach(guide=>{
   const introLink=one('.guide-intro-link',guide);
   if(introLink)introLink.onclick=e=>guideLink(e,'places');
   all('[data-plan-choice]',guide).forEach(link=>link.onclick=e=>guideLink(e,'plan',link.dataset.planChoice));
   const planSheets=all('.korea-plan-sheet',guide);
   all('.guide-plan-option input',guide).forEach(input=>{
     input.onchange=(event)=>{
       if(planSheets.length){
         const sheetId=input.getAttribute('aria-controls');
         planSheets.forEach(sheet=>sheet.hidden=sheet.id!==sheetId);
         koreaGuideMenu();
         if(event&&local)refreshRoutes();
       }else{
         one('[data-guide-consult]',guide).dataset.where=input.dataset.where;
       }
     };
     if(planSheets.length){
       if(input.checked)input.onchange();
       // A label tap forwards a synthetic click with detail 0 to the radio.
       // Keep focus on the choices for native arrow-key navigation.
       // ScrollTrigger resets the scroll position during the panel reflow.
       // Start native scrolling only after that refresh has finished.
       const revealPlan=keyboard=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
         if(!input.checked)return;
         const panel=document.getElementById(input.getAttribute('aria-controls'));
         // Sharing or reloading this chapter should open the selected trip.
         const hash='#'+panel.id;
         if(location.hash!==hash)history.pushState({world:'korea',section:'plan'},'',hash);
         if(keyboard)one('h3',panel).focus({preventScroll:true});
         panel.scrollIntoView({behavior:normal()?'smooth':'instant',block:'start'});
       }));
       input.addEventListener('click',()=>revealPlan(false));
       input.addEventListener('keydown',e=>{
         if(e.key!=='Enter'&&e.key!==' ')return;
         e.preventDefault();
         if(!input.checked){input.checked=true;input.dispatchEvent(new Event('change',{bubbles:true}))}
         revealPlan(true);
       });
     }
   });
 });
 // Each stop retains its place in the itinerary. Swap the photo after it has decoded.
 all('.spread').forEach(panel=>{
   const buttons=all('[data-picture]',panel);
   const frame=one('.scape',panel),caption=one('.scape-note',frame);
   let requested=one('button[aria-pressed="true"]',panel);
   const select=async btn=>{
     if(requested===btn)return;
     requested=btn;
     const next=new Image();
     next.src=btn.dataset.picture;
     next.alt=btn.dataset.caption;
     try{await next.decode()}catch{if(requested===btn)requested=null;return}
     if(requested!==btn)return;
     buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn));
     const old=all('img',frame);
     frame.insertBefore(next,caption);
     caption.textContent=next.alt;
     if(normal()){
       g.fromTo(next,{opacity:0},{opacity:1,duration:.42,ease:'sine.out',onComplete:()=>old.forEach(img=>img.remove())});
       g.fromTo(caption,{y:5},{y:0,duration:.4,overwrite:true});
     }else old.forEach(img=>img.remove());
   };
   buttons.forEach(btn=>{
     let hover;
     btn.onpointerenter=e=>{if(e.pointerType==='mouse')hover=setTimeout(()=>select(btn),110)};
     btn.onpointerleave=()=>clearTimeout(hover);
     btn.onclick=()=>select(btn);
     btn.onfocus=()=>{if(btn.matches(':focus-visible'))select(btn)};
   });
 });
 actors.forEach((el,i)=>{
   el.onpointerenter=ev=>{
     if(ev.pointerType!=='mouse'||travelling||early||progress>.009||performance.now()<hoverBlock||!normal())return;
     clearTimeout(timer);hot=i;paint(true);
     timer=setTimeout(()=>{
       if(hot===i&&!travelling){
         // Linger previews the view. The position under the pointer remains a stable click target.
         peek(i);
       }
     },260);
   };
   el.onpointerleave=()=>{if(hot===i){clearPeek();hot=-1;paint(true)}};
   el.onclick=ev=>enter(i,!ev.detail);
 });
 function label(i){
   const name=actors[i].dataset.label;
   const detail=one('.locality',plots[i]).lastChild.textContent;
   one('.place').textContent=name;
   one('.walk').firstChild.nodeValue='走進'+(i===11?'海底':detail)+' ';
 }
 function clearPeek(){
   clearTimeout(timer);
   if(preview===-1)return;
   const el=scenes[preview];
   g.killTweensOf(el);
   el.classList.remove('peek');
   el.hidden=preview!==chosen;
   el.style.opacity=1;
   preview=-1;
   label(chosen);
 }
 function peek(i){
   clearPeek();
   if(chosen===i||touch.matches)return;
   const el=scenes[i],{w,h,cx,cy,gh}=geometry;
   preview=i;
   el.classList.add('peek');
   el.hidden=false;
   const scale=gh/h*1.014;
   move(el,cx-w*.5-(i===0?.141*geometry.filmWidth*scale:0),cy-h*.5,scale);
   label(i);
   g.fromTo(el,{opacity:0},{opacity:1,duration:.32,overwrite:true});
 }
 all('.enter,.door-hit').forEach(el=>el.onclick=e=>enter(chosen,!e.detail));
 const nudge=(dir,key=false)=>switchWorld(mod(chosen+dir),key,dir);
 all('.prev,.next-place').forEach(el=>el.onclick=e=>nudge(el.matches('.prev')?-1:1,!e.detail));
 all('.world-list').forEach(el=>el.onclick=()=>{
   stop();stopSweep();clearPeek();
   chooseFromRoutes=routes.contains(el);
   if(entry&&scrollY<=1)rows.forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.world===entry.selected()));
   deck.showModal();
   one('[aria-pressed="true"]',deck)?.scrollIntoView({block:'nearest',behavior:'instant'});
 });
 rows.forEach(btn=>btn.onclick=e=>{
   const i=dict(btn.dataset.world);
   deck.close();
   if(e.detail&&document.activeElement?.matches('.world-list'))document.activeElement.blur();
   if(chooseFromRoutes)pickFromGuide(i,!e.detail);
   else if(inside)switchWorld(i,!e.detail);
   else enter(i,!e.detail);
 });
 one('.exit').onclick=e=>goHome(!e.detail);
 one('.ascend').onclick=e=>{
   if(e.metaKey||e.ctrlKey)return;
   e.preventDefault();
   stopSweep();
   if(!local)scope(true);
   travel('#classics',()=>{
     remember('destination');
     paintGuide();
     if(!e.detail)one('.guide-deck h2',guides[chosen]).focus({preventScroll:true});
   });
 };
 all('.mast a[href^="#"],.to-routes,.to-top').forEach(a=>a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey)return;
   stopSweep();
   autoScope=a.hash==='#top';
   if(entry)entry.idle();
   if(!autoScope&&local)scope(false);
 },{capture:true}));
 function changeHistory(load=false){
   all('dialog[open]').forEach(dialog=>dialog.close());
   volumes.forEach(v=>v.releaseDay());
   if(entry)entry.idle();
   const leaf=document.getElementById(location.hash.slice(1));
   if(leaf?.matches('.leaf52')){
     const guide=leaf.closest('[data-guide]'),key=leaf.closest('[data-volume52]').dataset.volume52;
     stop();stopSweep();autoScope=true;
     guide.querySelectorAll('.choice47').forEach(p=>p.hidden=p!==leaf.closest('.choice47'));
     guide.querySelectorAll('[data-area]').forEach(a=>{if(a.dataset.area===key)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
     choose(dict(guide.dataset.guide),false);scope(true,false);
     leaf.scrollIntoView({block:'start',behavior:'instant'});paint(true);paintGuide();return;
   }
   const sheet=volumes.find(v=>'#'+v.panel.id===location.hash);
   if(sheet){
     sheet.prepare();
     sheet.panel.scrollIntoView({behavior:'instant',block:'start'});
     paint(true);paintGuide();
     return;
   }
   const selectedDay=location.hash.match(/^#(busan|jeju|seoul)-day-([1-5])$/);
   if(selectedDay&&document.getElementById(location.hash.slice(1))){
     volumes.find(v=>v.key===selectedDay[1]).visitDay(document.getElementById(location.hash.slice(1)));
     return;
   }
   if(museum&&location.hash==='#world-korea'){museum.go(1);return}
   const match=location.hash.match(/^#(world|trips|destination|places|plan)-([a-z-]+)$/);
   stop();stopSweep();
   const i=match?dict(match[2]):-1;
   if(i>=0){
     autoScope=true;
     if(entry&&match[1]==='world'){enter(i,false,false);return}
     if(match[1]!=='world'){
       choose(i,false);scope(true,false,history.state?.panel);
       const subview=match[1]==='places'||match[1]==='plan';
       const target=subview?one('#'+match[1]+'-'+match[2],guides[i]):routes;
       target.scrollIntoView({block:'start',behavior:'instant'});
       paint(true);paintGuide();
     }else if(!load&&inside){
       crossTo(i,mod(i-chosen)<=W/2?1:-1);
     }else{
       choose(i,false);
       enter(i,false,false);
     }
   }else if(!location.hash||location.hash==='#top'){
     if(!load)goHome(false,false);
   }else{
     autoScope=false;
     if(local)scope(false,false,location.hash==='#classics'?history.state?.panel:undefined);
     const target=document.getElementById(location.hash.slice(1));
     if(target&&!load)target.scrollIntoView({block:'start',behavior:'instant'});
   }
 }
 document.addEventListener('locate56',e=>{
   const {hash,keyboard}=e.detail;
   const place=document.getElementById(hash.slice(1));
   const guide=place?.closest('[data-guide]');
   if(!guide||!place.matches('.leaf52,.korea-plan-sheet'))return;
   const url=new URL(location.href);url.searchParams.delete('area');url.hash=hash;
   if(location.href!==url.href)history.pushState({world:guide.dataset.guide,section:'day'},'',url);
   changeHistory(false);
   if(keyboard)place.querySelector('h4[tabindex],h3[tabindex]')?.focus({preventScroll:true});
 });
 all('.shelf a[href^="#plan-sheet-"]').forEach(link=>link.onclick=e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
   e.preventDefault();
   if(location.hash!==link.hash)history.pushState({world:'korea',section:'plan'},'',link.hash);
   changeHistory(false);
   if(!e.detail)one('h3',activeVolume().panel).focus({preventScroll:true});
 });
 history.scrollRestoration='manual';
 window.addEventListener('popstate',()=>changeHistory(false));
 document.addEventListener('keydown',e=>{
   if(museum||one('dialog[open],.mast.open')||e.altKey||e.ctrlKey||e.metaKey)return;
   if(entry){
     if(!scrollY&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();entry.move(e.key==='ArrowLeft'?-1:1)}
     return;
   }
   if(scrollY>geometry.dist*.56)return;
   if(e.key==='Escape'&&progress>.05){e.preventDefault();goHome(true)}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
      e.preventDefault();nudge(e.key==='ArrowLeft'?-1:1,true);
   }
 });
 // Only an intentional horizontal drag changes the place. Leave vertical scroll to the browser.
 let blockClick=0;
 stage.addEventListener('pointerdown',e=>{
   if(entry||!e.isPrimary||e.button!==0){drag=null;return}
   if(e.pointerType==='touch')stop();
   drag={x:e.clientX,y:e.clientY,id:e.pointerId};
 },{passive:true});
 stage.addEventListener('pointercancel',()=>{drag=null});
 window.addEventListener('pointerup',e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;
   if(Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.6&&(progress<.06||inside)){
      blockClick=performance.now()+330;
      hoverBlock=performance.now()+420;
      nudge(dx<0?1:-1);
   }
 },{passive:true});
 stage.addEventListener('click',e=>{
   if(e.detail&&performance.now()<blockClick){e.preventDefault();e.stopImmediatePropagation()}
 },true);
 window.addEventListener('wheel',stop,{passive:true});
 document.addEventListener('cancel-travel',stop);
 window.addEventListener('scroll',scroll,{passive:true});
 if(!museum&&window.mountEntrance41&&one('.entrance41')){
   entry=window.mountEntrance41({
     stage,atlas,header,routes,destinations:Object.fromEntries(scenes.map(scene=>[scene.dataset.id,one('img',scene).src])),
     onVisit:(id,key)=>enter(dict(id),key),
     onBack:key=>goHome(key),
     onGuide:key=>{
       remember('destination');entry.continueToGuide(key);paint(true);paintGuide();
     }
   });
 }
 const resize=new ResizeObserver(()=>measure());
 resize.observe(stage);resize.observe(atlas);resize.observe(hall);
 still.addEventListener('change',()=>{stop();stopSweep();measure();koreaGuideMenu();refreshRoutes()});
 window.atlasDestination=()=>entry&&scrollY<atlas.offsetHeight?(scrollY<stage.offsetHeight?entry.place():countryName(chosen)+'・'+one('.locality',plots[chosen]).lastChild.textContent):progress<.69&&(chosen!==0||inside)?countryName(chosen)+'・'+one('.locality',plots[chosen]).lastChild.textContent:'';
 document.body.classList.add('ready');
 measure();
 rows.forEach((r,i)=>r.setAttribute('aria-pressed',i===0));
 updateControls();
 if(entry){
   choose(dict(entry.selected()),false);
 }
 if(museum){
   choose(dict('korea'),false);scope(true);
 }
 changeHistory(true);
 if(normal()&&!navigator.connection?.saveData)window.addEventListener('load',()=>window.setTimeout(prepare,1100),{once:true});
})();
