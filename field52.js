'use strict';
(()=>{
 const $=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)];
 const low=matchMedia('(prefers-reduced-motion: reduce)');
 const behavior=()=>low.matches?'instant':'smooth';
 const root=document.documentElement;
 const map=$('#map52'), japan=$('.atlas-japan'), strip=$('#places-japan');
 if(strip){
   const regions=all('[data-area]',strip), controls=all('[data-step52]'), range=$('.range52');
   const work=()=>{
     if(!strip.clientWidth)return;
     const x=strip.getBoundingClientRect().left;
     const visible=regions.filter(a=>{
       const r=a.getBoundingClientRect();return r.left+r.width*.5>x&&r.left+r.width*.5<x+strip.clientWidth;
     });
     controls[0].disabled=strip.scrollLeft<2;
     controls[1].disabled=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-2;
     if(visible.length){
       const start=regions.indexOf(visible[0])+1,stop=start+visible.length-1;
       const text=(start===stop?start:start+' – '+stop)+' / '+regions.length;
       if(text!==range.textContent)range.textContent=text;
     }
   };
   const align=(link,instant=false)=>{
     if(!link||!strip.clientWidth)return;
     const left=link.offsetLeft-regions[0].offsetLeft;
     strip.scrollTo({left,behavior:instant?'instant':behavior()});
   };
   new ResizeObserver(()=>{work();const link=$('[aria-current]',strip);if(link&&!link.matches(':first-of-type')&&location.hash!=='#places-japan')align(link,true)}).observe(strip);
   strip.addEventListener('scroll',work,{passive:true});
   controls.forEach(b=>b.onclick=()=>{
     const step=regions[1].offsetLeft-regions[0].offsetLeft;
     const i=Math.round(strip.scrollLeft/step)+Number(b.dataset.step52)*Math.max(1,Math.floor(strip.clientWidth/step));
     align(regions[Math.min(regions.length-1,Math.max(0,i))]);
   });
   strip.addEventListener('keydown',e=>{
     if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
     const i=regions.indexOf(e.target);if(i<0)return;
     const j=e.key==='Home'?0:e.key==='End'?regions.length-1:i+(e.key==='ArrowRight'?1:-1);
     const target=regions[j];if(!target)return;
     e.preventDefault();target.focus({preventScroll:true});align(target);
   });
   let drag=null;
   strip.addEventListener('pointerdown',e=>{
     if(e.pointerType==='mouse'&&e.button===0)drag={x:e.clientX,offset:strip.scrollLeft,active:false};
   });
   strip.addEventListener('dragstart',e=>e.preventDefault());
   strip.addEventListener('pointermove',e=>{
     if(!drag||!e.buttons)return;
     if(!drag.active&&Math.abs(e.clientX-drag.x)>8){
       strip.setPointerCapture(e.pointerId);strip.classList.add('sliding52');drag.active=true;
     }
     if(drag.active)strip.scrollLeft=drag.offset+drag.x-e.clientX;
   });
   const release=()=>{
     if(drag?.active)strip.classList.remove('sliding52');
     drag=null;
   };
   window.addEventListener('pointerup',release);strip.addEventListener('pointercancel',release);
   japan.addEventListener('select52',e=>align(regions.find(el=>el.dataset.area===e.detail),true));
   const panel=$('.sheet-map56',map);
   const section=key=>$('[data-opening="'+key+'"]');
   const guide=()=>$('.destination-guide:not([hidden])')?.dataset.guide;
   const title=$('#map-title52'), close=$('.dismiss',map);
   all('[data-map52]').forEach(button=>button.onclick=()=>{
     const id=button.closest('[data-opening]')?.dataset.opening||guide()||'japan';
     const chart=$('.japan-quick52 nav',section(id));
     if(!chart)return;
     title.textContent=chart.dataset.title56||'日本八區';
     $('.map-name56',map).textContent=chart.dataset.en56||'Japan';
     $('.map-note56',map).textContent=['japan','korea','thailand'].includes(id)?'選地區，查看行程':'點地名，跳到當天行程';
     close.setAttribute('aria-label','關閉'+title.textContent+'地圖');
     map.dataset.chart=id;
     panel.replaceChildren(chart.cloneNode(true));
     const source56=$('#destination-'+id);
     const current=id==='korea'?$('.korea-plan-sheet:not([hidden])',source56)?.id.replace('plan-sheet-','')
       :$('[data-area][aria-current]',source56)?.dataset.area||$('.rail52 a[aria-current]',source56)?.hash.slice(1);
     if(button.closest('.guide-bar,.destination-guide')&&current){
       const stop=$('[data-pin52="'+current+'"],[data-stop56="'+current+'"]',panel);
       stop?.setAttribute('aria-current','location');
     }
     map.showModal();map.scrollTop=0;
   });
   // Native links remain shareable, including when opened in a new tab.
   document.addEventListener('click',e=>{
     const link=e.target.closest('[data-pin52],[data-stop56]');
     if(!link||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.defaultPrevented)return;
     e.preventDefault();
     if(map.open)map.close();
     document.dispatchEvent(new Event('cancel-travel'));
     if(link.dataset.pin52||link.hash==='#plan-thailand'){
       const group=link.dataset.pin52?japan:$('.atlas-thailand');
       group.dispatchEvent(new CustomEvent('mapchoice52',{detail:link.dataset.pin52||link.dataset.stop56}));
       return;
     }
     document.dispatchEvent(new CustomEvent('locate56',{detail:{hash:link.hash,keyboard:!e.detail}}));
   });

 }
 // The day links are anchors, so back, reload and sharing all refer to the same spread.
 const bar=$('.guide-bar'), top=$('.mast');
 const measure=()=>{
   const h=bar?bar.offsetHeight:top?.offsetHeight||0;
   if(h)root.style.setProperty('--bar52',h+'px');
 };
 if(bar||top)new ResizeObserver(measure).observe(bar||top);
 measure();
 const books=all('[data-volume52]').map(book=>({
   book,rail:$('.rail52',book),tabs:all('.rail52 a',book),pages:all('.leaf52',book),focus:-1
 }));
 let raf=0;
 function track(){
   raf=0;
   const opened=books.find(({book,rail})=>rail&&book.getClientRects().length>0);
   if(!opened)return;
   const {rail,tabs,pages}=opened,view=rail.getBoundingClientRect();
   if(view.top>innerHeight||view.bottom<0)return;
   const line=view.bottom+Math.min(148,.18*innerHeight);
   let i=pages.findLastIndex(p=>p.getBoundingClientRect().top<=line);
   if(i<0)i=0;
   if(i===opened.focus&&rail.dataset.width===String(rail.clientWidth))return;
   opened.focus=i;rail.dataset.width=rail.clientWidth;
   tabs.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   const row=tabs[i].parentElement, x=tabs[i].offsetLeft, w=tabs[i].offsetWidth;
   const symbols=row.querySelectorAll('.move52 img');
   symbols.forEach((img,j)=>img.hidden=j!==i);
   row.style.setProperty('--station52',x+w/2+'px');
   row.scrollTo({left:x+(w-row.clientWidth)/2,behavior:behavior()});
 }
 function queue(){if(!raf)raf=requestAnimationFrame(track)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
 document.addEventListener('select52',queue);
 document.fonts.ready.then(queue);
 all('[data-leaf52]').forEach(link=>link.onclick=e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   const section=document.getElementById(link.hash.slice(1));
   if(!section)return;
   e.preventDefault();document.dispatchEvent(new Event('cancel-travel'));
   if(location.hash!==link.hash)history.pushState({},'',link.hash);
   section.scrollIntoView({behavior:Math.abs(section.getBoundingClientRect().top)>innerHeight*1.5?'instant':behavior(),block:'start'});
   if(!e.detail)$('h4',section).focus({preventScroll:true});
 });
 let keep=true;
 for(const kind of ['wheel','touchstart','pointerdown','keydown'])addEventListener(kind,()=>keep=false,{once:true,passive:true});
 const target=document.getElementById(location.hash.slice(1));
 if(target?.classList.contains('leaf52'))addEventListener('load',()=>document.fonts.ready.then(()=>requestAnimationFrame(()=>{
   if(keep&&'#'+target.id===location.hash){measure();target.scrollIntoView({block:'start',behavior:'instant'})}
 })),{once:true});
})();
