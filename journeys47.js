(()=>{
 'use strict';
 const $=(s,el=document)=>el.querySelector(s), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
 const still=matchMedia('(prefers-reduced-motion:reduce)');
 const move=(target,how='smooth')=>target.scrollIntoView({block:'start',behavior:still.matches?'instant':how});
 all('[data-quick47]').forEach(b=>b.onclick=()=>{const panel=document.getElementById(b.dataset.summary);panel.showModal();panel.scrollTop=0});
 all('.regions47').forEach(guide=>{
   const id=guide.dataset.atlas47;
   const menu=$('.paint47',guide), pages=$('.portfolios47',guide);
   const set=(a,scroll)=>{
     all('[data-area]',menu).forEach(t=>t.toggleAttribute('aria-current',t===a));
     a.setAttribute('aria-current','true');
     const pick=document.getElementById(a.getAttribute('aria-controls'));
     all('.choice47',pages).forEach(p=>p.hidden=p!==pick);
     guide.dispatchEvent(new CustomEvent('select52',{bubbles:true,detail:a.dataset.area}));
     if(!scroll)return;
     const url=new URL(location.href);
     url.searchParams.set('area',a.dataset.area);url.hash='plan-'+id;
     history.replaceState(history.state,'',url);
     if(!still.matches) $('header img',pick).animate([{transform:'scale(1.06)'},{transform:'none'}],{duration:1060,easing:'ease-out'});
     move(pages);$('h3',pick).focus({preventScroll:true});
   };
   guide.addEventListener('mapchoice52',e=>{
     const button=all('[data-area]',menu).find(a=>a.dataset.area===e.detail);
     if(!button)return;
     set(button,false);
     const url=new URL(location.href);
     url.searchParams.set('area',button.dataset.area);url.hash='plan-'+id;
     history.pushState({world:id,section:'plan'},'',url);
     move(pages,'instant');
     $('h3',document.getElementById(button.getAttribute('aria-controls'))).focus({preventScroll:true});
   });
   const sync=()=>{const choice=document.getElementById(location.hash.slice(1))?.closest('[data-volume52]')?.dataset.volume52||new URLSearchParams(location.search).get('area');const a=all('[data-area]',menu).find(a=>a.dataset.area===choice);if(a)set(a,false)};
   sync();addEventListener('popstate',sync);
   all('[data-area]',menu).forEach(a=>a.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();set(a,true);
   }));
   all('[data-switch47]',pages).forEach(a=>a.onclick=event=>{
    event.preventDefault();
    history.replaceState(history.state,'',a.hash);move(menu);
    $('[aria-current]',menu).focus({preventScroll:true});
   });
 });
 const launcher=$('.donki-float47'), button=$('button',launcher), dlg=$('#donki46'),grip=$('.donki-title',dlg);
 const inBox=(node,x,y)=>{
   const m=8, v=visualViewport;
   const limit=(l,n,h)=>Math.max(l,Math.min(n,h));
   const left=v?.offsetLeft||0,top=v?.offsetTop||0;
   node.style.left=limit(m+left,x,left+(v?.width||innerWidth)-node.offsetWidth-m)+'px';
   node.style.top=limit(m+top,y,top+(v?.height||innerHeight)-node.offsetHeight-m)+'px';
   node.style.bottom='auto';
 };
 const fit=node=>{if(node.getClientRects().length){const b=node.getBoundingClientRect();inBox(node,b.left,b.top)}};
 const save=node=>{try{const b=node.getBoundingClientRect();sessionStorage.setItem('corner-47-'+node.className,JSON.stringify([b.left,b.top]))}catch{}};
 const recall=node=>{try{const pos=JSON.parse(sessionStorage.getItem('corner-47-'+node.className));if(pos){inBox(node,...pos);return true}}catch{}return false};
 function drag(node,handle){
  let down=null,dragged=false;
  handle.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    const r=node.getBoundingClientRect();down={id:e.pointerId,x:e.clientX,y:e.clientY,l:r.left,t:r.top};dragged=false;
    handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove',e=>{
    if(!down||e.pointerId!==down.id)return;
    let dx=e.clientX-down.x,dy=e.clientY-down.y;
    if(Math.hypot(dx,dy)<=5&&!dragged)return;
    dragged=true;inBox(node,down.l+dx,down.t+dy);
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])handle.addEventListener(ev,e=>{
    if(down?.id!==e.pointerId)return;
    down=null;if(dragged)save(node);
  });
  handle.addEventListener('click',e=>{if(dragged&&e.detail){e.preventDefault();e.stopImmediatePropagation();dragged=false}},true);
  handle.addEventListener('keydown',e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(!dir||e.target!==handle)return;
    e.preventDefault();e.stopPropagation();
    const r=node.getBoundingClientRect();inBox(node,r.left+dir[0]*22,r.top+dir[1]*22);save(node);
  });
 }
 dlg.classList.add('floating47');button.setAttribute('aria-description','拖曳可移動');
 drag(launcher,button);drag(dlg,grip);recall(launcher);
 dlg.addEventListener('dock',()=>{
   const r=launcher.getBoundingClientRect();
   if(!recall(dlg))inBox(dlg,r.left,Math.max(8,r.top-dlg.offsetHeight-9));
   launcher.hidden=true;dlg.scrollTop=0;grip.focus({preventScroll:true});
 });
 dlg.addEventListener('fit-content',()=>fit(dlg));
 const restore=()=>{launcher.hidden=false;if(launcher.style.left)fit(launcher);button.focus({preventScroll:true})};
 dlg.addEventListener('close',restore);
 new MutationObserver(()=>{if(!dlg.open&&launcher.hidden)restore()}).observe(dlg,{attributes:true,attributeFilter:['open']});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dlg.open&&!document.querySelector('dialog:modal')){e.preventDefault();e.stopImmediatePropagation();dlg.close();restore()}},true);
 if($('.pages46')&&/^#day-[1-9]$/.test(location.hash)){
   // Anchor once after local fonts and covers settle. Never re-anchor after the guest acts.
   const hash=location.hash;
   let untouched=true;
   for(const ev of ['pointerdown','keydown','wheel','touchstart'])addEventListener(ev,()=>{untouched=false},{once:true,passive:true});
   const align=()=>{if(untouched&&location.hash===hash)$(hash)?.scrollIntoView({behavior:'instant'})};
   const settle=()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(align)));
   if(document.readyState==='complete')settle();else addEventListener('load',settle,{once:true});
 }
 dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dlg.close()}e.stopPropagation()});
 dlg.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
 new ResizeObserver(()=>fit(dlg)).observe(dlg);
 const reflow=()=>{if(launcher.style.left)fit(launcher);fit(dlg)};
 addEventListener('resize',reflow);window.visualViewport?.addEventListener('resize',reflow);
 const inView=new Set();
 const see=new IntersectionObserver(items=>{items.forEach(it=>{
   if(it.isIntersecting){it.target.classList.add('in47');inView.add(it.target)}
   else inView.delete(it.target);
  });if(!busy){busy=true;requestAnimationFrame(tick)}},{threshold:.045});
 all('.day46,.coverpaper47,.paint47,.scroll47,.frieze47,.kr-sight[data-block],.choice47').forEach(e=>see.observe(e));
 let busy=false;
 const tick=()=>{
  busy=false;if(still.matches)return;
  for(const node of inView){
   const r=node.getBoundingClientRect();
   const step=Math.max(-1,Math.min(1,(innerHeight/2-r.top-r.height/2)/(innerHeight+r.height)*2));
   node.style.setProperty('--step47',step.toFixed(3));
  }
 };
 addEventListener('scroll',()=>{if(!busy){busy=true;requestAnimationFrame(tick)}},{passive:true});
})();
